# Milestone 3 Plan — Local Rendering Companion Boundary

**Status:** Architecture & contract baseline (not implemented in v0.1.0).  
**Prerequisite:** Explicit owner acceptance of Milestones 1–2 before implementation begins.  
**Related:** [docs/studio-handoff/ENGINE-INTEGRATION.md](studio-handoff/ENGINE-INTEGRATION.md) · [docs/studio-handoff/SECURITY.md](studio-handoff/SECURITY.md)

## Purpose

Define the exact responsibility boundary, loopback API contract, frontend adapter seam, and security guardrails between the browser-based **Open Movie Maker Studio** frontend and a separately installed **local rendering companion** that operates [Open Movie Machine](https://github.com/AdventureNLearn/open-movie-machine) on the user's machine.

## 1. Responsibility Split

| Concern | Browser (Studio Frontend) | Local Companion (Separate Local Process) |
|---------|---------------------------|------------------------------------------|
| **Metadata & UX** | Owns project, scene, shot, asset, and render-settings metadata in IndexedDB; renders UI states, FPS planning controls, queue, QC, and logs. | Does not serve the UI or own browser-only drafts. |
| **Filesystem & Media** | Never scans disk or sends raw host paths; only references opaque `workspace_id` handles returned by the companion. | Owns explicit folder authorization, manifest inspection, path containment, and media I/O. |
| **Process Execution** | Never invokes FFmpeg/Python or passes shell strings, executable paths, or arbitrary CLI flags. | Maps allowlisted operations to pinned Open Movie Machine scripts via argument arrays (`shell: false`). |
| **Job Truth & QC** | Displays only companion-confirmed state, progress, outputs, and QC results; never fabricates success or progress. | Owns job state machine (`queued` → `running` → `succeeded \| failed \| cancelled`), real output verification (`ffprobe`/decode checks), and log redaction. |
| **Reconciliation** | Surfaces diffs when browser metadata and local project files diverge; requires explicit user choice. | Never silently overwrites local project files. |

## 2. Loopback API Contract (`/api/v1`)

- **Transport:** HTTP + JSON bound strictly to loopback (`127.0.0.1:<port>`). Never bind to `0.0.0.0` or expose on LAN by default.
- **Versioning:** Major version in path (`/api/v1`) and in health payload (`protocol_version: "1"`). Studio rejects unsupported major versions.
- **Authentication:** All endpoints except `/health` and `/session/pair` require `Authorization: Bearer <session_token>`.

### `GET /api/v1/health` (unauthenticated discovery)

Returns companion status, protocol compatibility, and advertised capabilities:

```json
{
  "status": "ok",
  "protocol_version": "1",
  "companion_version": "0.1.0",
  "engine": {
    "available": true,
    "version": "0.1.0"
  },
  "capabilities": [
    "workspace.authorize",
    "workspace.inspect",
    "render.submit",
    "render.status",
    "render.logs",
    "render.cancel"
  ],
  "requires_pairing": true
}
```

### `POST /api/v1/session/pair` and `POST /api/v1/session/revoke`

- User enters a short-lived, one-time pairing code displayed by the local companion CLI/tray.
- Companion validates the request `Origin` against its allowlist, binds the issued high-entropy `session_token` to that origin, and returns `{ "session_id", "token", "expires_at" }`.
- `POST /api/v1/session/revoke` immediately invalidates the active session token from Studio Settings.

### `GET /api/v1/workspaces` and `POST /api/v1/workspaces/authorize`

- Companion opens a native OS directory picker (or lists roots explicitly registered via the companion CLI) and returns `{ "workspace_id", "label", "authorized_at" }`.
- The browser never submits arbitrary filesystem paths.

### `POST /api/v1/workspaces/{workspace_id}/inspect`

- Inspects manifests and inputs within the authorized root.
- Returns `{ "valid", "engine_manifest_version", "missing_inputs": [], "warnings": [], "diff_summary" }`.

### `POST /api/v1/renders`

- Requires an `Idempotency-Key` header.
- Request body (strict schema, `additionalProperties: false`):

```json
{
  "workspace_id": "ws_example",
  "project_id": "proj_example",
  "scope": {
    "scene_ids": ["sc_01"],
    "shot_ids": ["sh_01"]
  },
  "fps": 60,
  "resolution": "1920x1080",
  "profile_id": "preview_mp4",
  "dry_run": false
}
```

- **Bounds:**
  - `fps`: integer `24..200` (matches Studio domain rules; audio timing remains time-based and authoritative).
  - `resolution`: allowlisted preset (`"1280x720" | "1920x1080" | "3840x2160"`).
  - `profile_id`: must match an allowlisted profile advertised by the companion.
  - Rejects executable names, shell strings, environment variables, or arbitrary input/output paths.
- **Response (`202 Accepted`):** `{ "job_id", "status": "queued", "accepted_config", "created_at" }`.

### `GET /api/v1/renders` and `GET /api/v1/renders/{job_id}`

Returns authoritative job state:

```json
{
  "job_id": "job_example",
  "workspace_id": "ws_example",
  "project_id": "proj_example",
  "status": "running",
  "progress": {
    "completed_frames": 120,
    "total_frames": 600
  },
  "started_at": "2026-12-18T17:00:00Z",
  "finished_at": null,
  "output": null,
  "error": null
}
```

- `progress` is `null` if the underlying engine does not report measurable progress.
- `output` (`{ "relative_path", "bytes", "verified" }`) is populated only after the render finishes and output verification succeeds.

### `GET /api/v1/renders/{job_id}/logs?cursor=<opaque>`

- Returns paginated, path-redacted stdout/stderr lines and a `next_cursor`.

### `POST /api/v1/renders/{job_id}/cancel`

- Cancels a running or queued job owned by the active session (graceful `SIGTERM`, followed by forced termination after a bounded grace period).

## 3. Frontend Integration Seam (`src/services/engine/`)

When Milestone 3 implementation begins:

- Introduce a typed `CompanionClient` interface in `src/services/engine/` with two implementations:
  1. `DisconnectedCompanionClient` — default fallback preserving Milestone 1–2 behavior (render disabled, honest empty states).
  2. `HttpCompanionClient` — enabled only after explicit user connection and pairing.
- Retry policy:
  - Auto-retry **only** idempotent `GET` status/log reads with bounded exponential backoff.
  - **Never** auto-retry `POST /api/v1/renders` after ambiguous network failures; require explicit user confirmation or idempotent status lookup.
- Never report render success in UI until the companion returns `status: "succeeded"` with `output.verified === true`.

## 4. Security Guardrails

1. **Loopback & DNS rebinding protection:** Bind `127.0.0.1` only; reject any request whose `Host` header is not `127.0.0.1:<port>` or `localhost:<port>`.
2. **Origin + session token auth:** Enforce an exact allowed-`Origin` list (local Vite dev/preview or explicitly configured Studio origin) **in addition to** the paired `Bearer` token; never rely on CORS alone.
3. **Strict schema validation:** Validate every payload with strict types, integer bounds, allowlisted enums, and `additionalProperties: false`.
4. **Path containment:** Canonicalize (`realpath`) every resolved input and output path and assert it stays inside the authorized `workspace_id` root; reject `..`, drive/UNC escapes, and symlinks pointing outside the root.
5. **Subprocess isolation:** Invoke pinned Open Movie Machine scripts via `execFile`/`spawn` with argument arrays (`shell: false`), a minimal allowlisted child-process environment (no inherited user secrets/tokens), bounded job timeouts, and zero outbound network calls during rendering.
6. **Diagnostic redaction:** Redact host usernames and absolute filesystem paths outside the authorized workspace root before returning logs or error summaries to the browser.
7. **Session revocation:** Provide a one-click Disconnect / Revoke Session control in Studio Settings and a corresponding stop/revoke control in the companion.

## 5. Acceptance Gate (Before Milestone 4)

- Health/version handshake and major-version rejection tested.
- Pairing, invalid-token rejection, bad-`Origin` rejection, and DNS-rebinding `Host` rejection tested.
- Path traversal and symlink escape attempts rejected in automated tests.
- Failure, cancellation, timeout, and companion-disconnect states surfaced cleanly in Studio UI.
- Separate security review completed on the companion before any public release.
