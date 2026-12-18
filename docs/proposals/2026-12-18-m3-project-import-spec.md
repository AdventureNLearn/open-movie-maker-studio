---
status: READY
project: open-movie-maker-studio
confidentiality: PUBLIC
date: 2026-12-18
target_builder: review-only
---

## Executive Summary
- Reconciles the Project Import & Active-Work Transfer proposal against the current Studio and Open Movie Machine main branches. The original draft assumes a native project manifest and API that neither repository currently defines.
- Preserves the established Milestone 3 companion architecture: versioned /api/v1 routes, explicit pairing/session authorization, approved workspace_id handles, and companion-owned filesystem access.
- Defines a read-only import path for the actual engine inputs: Markdown shot list, audio-bus CSV, shot clips, and referenced audio/media files. No fabricated native JSON manifest or guessed version metadata.
- Maps source data into Studio's existing IndexedDB domain and identifies required schema extensions for provenance, diagnostics, and version lineage.
- Recommends import-only as the first slice; native round-trip export stays out of scope until a machine-readable native project format and lossless writer are verified.

## Sources & Verification
- **Verified — Studio Milestone 3 plan:** docs/MILESTONE-3-PLAN.md specifies a loopback-only companion, versioned /api/v1 routes, health discovery, one-time pairing, bearer session tokens, explicit workspace authorization, inspect, render submission/status/cancel, strict schemas, path containment, and a typed companion-client seam. The plan is architecture-only; no companion is implemented.
- **Verified — Studio engine integration contract:** docs/studio-handoff/ENGINE-INTEGRATION.md confirms the companion does not yet exist, requires explicit connection and folder authorization, and prohibits arbitrary paths, shell strings, silent filesystem scanning, and unverified render success.
- **Verified — Studio domain/storage:** src/domain/project.ts, scene.ts, shot.ts, src/services/storage/db.ts, and studioRepository.ts show the current Project/Scene/Shot records and IndexedDB stores. Current Shot has one optional durationSeconds, asset references, and clip state; there is no native shot-version collection, lock state, import provenance, or diagnostic store.
- **Verified — Engine project inputs:** open-movie-machine README.md, PROCESS.md, templates/SHOT-LIST-TEMPLATE.md, templates/AUDIO-BUS-TEMPLATE.csv, and scripts/README.md define the workflow around a Markdown shot list, CSV audio bus, clips folder named by shot ID, and audio root. build_episode.py accepts these as separate CLI inputs and supports --dry-run. No canonical native project JSON manifest or project-folder schema is defined in the inspected public engine files.
- **Verified — versioning intent, not machine-readable metadata:** Engine process guidance says stages and shots are locked by the Producer and changes should be made as new versions without overwriting locked files. The inspected templates do not define standardized version metadata, lock fields, or parent-version lineage.
- **Verified — repository state at inspection:** Studio main was at 653d1e05298234c2d1bb9d3e3cb88068790272cc; only the protected main branch existed and there were no open PRs. The private research inbox contained no project research files. No private-repository content is included in this public proposal.
- **[UNKNOWN]** Exact native conventions for versioned shot files, project identity/title/status, scene metadata beyond the shot-list table, and asset catalog semantics. These must be decided explicitly or supplied by the user; they must not be inferred.
- **[UNKNOWN]** Whether the companion implementation will use the illustrative routes/payloads in the Milestone 3 plan exactly or refine them. This proposal requires compatibility with the existing /api/v1 pairing/workspace model, not byte-for-byte adoption of unimplemented examples.

## Proposed Next Steps

### 1. Preserve the established companion contract
Do not implement the earlier draft's standalone /api/health, project_ref, or X-Studio-Bridge-Token protocol. Use the existing lifecycle:
1. Studio calls GET /api/v1/health.
2. User pairs the Studio origin with the companion using the short-lived code flow.
3. User authorizes a workspace through the companion; Studio receives an opaque workspace_id.
4. Studio requests inspect/import preview using only workspace_id and an opaque project reference selected from companion-discovered entries.
5. Companion resolves files under the authorized root and returns normalized metadata, diagnostics, and a source fingerprint. The browser never submits or stores an OS path.

The current plan defines POST /api/v1/workspaces/{workspace_id}/inspect. Add import preview/commit as compatible, explicitly versioned operations under the same workspace boundary. Final route names and payloads must be decided before implementation; do not create a second authentication or workspace model.

### 2. Define the native-source adapter honestly
The first adapter should consume the actual documented inputs:
- Shot list: Markdown metadata and 12-column shot tables.
- Audio bus: CSV rows with bus, cue, shot, relative audio file, frame positions, gain, fades, prelap, and mix metadata.
- Picture clips: files named by shot ID in the authorized clips directory.
- Audio: files referenced by the audio-bus CSV, resolved relative to the authorized audio root.
- Optional project/style documents: include only when a stable public schema and import mapping are verified.

Do not require or pretend the engine already has project.json. A normalized Studio import payload may be JSON, but it is adapter output—not a native engine manifest. Preserve original source files as read-only inputs.

### 3. Map to Studio domain with explicit extension work
Initial mapping:
- Project: create a Studio Project from user-confirmed title/identity and import provenance. Existing Project.name is the display title; status is draft, active, or archived. Do not invent a source project ID or timestamps if none exist.
- Scene: derive scene groups/order from the shot-list table's Scene column. A scene title or identifier absent from source remains unresolved or user-editable during preview.
- Shot: map shot ID, order, scene association, duration, description/camera/dialogue/lip-sync fields where source columns support them. Preserve original timecodes and raw source rows in provenance.
- Assets: register only discovered files and explicit references. Preserve unresolved audio references as missing-asset diagnostics; do not create dummy media or silently drop references.
- FPS: parse the shot-list frame-rate declaration when present. If absent or malformed, keep FPS unresolved and disable frame-derived calculations. The build script's output --fps option is not proof that the source shot list contains a valid FPS.
- Audio timing: preserve CSV frame positions exactly and record the frame-rate basis used to interpret them. If source FPS cannot be established, mark frame-to-time conversions unresolved rather than guessing.
- Version/lock lineage: engine process guidance describes versioning and locks conceptually, but no standardized machine-readable fields were found. Until a verified convention exists, import the selected source artifact as a single snapshot and mark lock/version lineage unknown. Do not manufacture locked, draft, or parent_version_id values.

Before implementation, extend Studio's domain and IndexedDB migration deliberately. Existing stores cover projects, scenes, shots, assets, and render settings; they do not include import provenance, diagnostics, raw-source extensions, or shot versions. Avoid storing raw host paths in browser persistence. Review the existing optional Project.localFolderPath field against the Milestone 3 no-host-path boundary and replace it with an opaque companion workspace reference if necessary.

### 4. Keep import non-destructive and separate from export
- Preview and import open source files read-only; they create no caches, lockfiles, temporary files, or writes in the source project.
- Use short-lived preview IDs and a deterministic source fingerprint; require a fresh preview if source changes before confirmation.
- Import writes only to Studio's IndexedDB active copy.
- Initial Milestone 3 acceptance covers import and subsequent Studio editing only.
- Defer native export/round-trip writing. The engine documents build inputs and CLI behavior, not a canonical project writer. A Studio-owned interchange JSON export may be considered separately, clearly labeled as interchange data—not a native Open Movie Machine project.

### 5. Recast fixtures and tests around actual engine formats
Create a small synthetic fixture containing:
- A public-safe Markdown shot list using the documented table shape.
- A synthetic audio-bus CSV using the documented header.
- Harmless placeholder clip/audio files, plus intentionally missing references.
- Cases for absent FPS, malformed timecodes/rows, duplicate shot IDs, path traversal, absolute paths, symlink escape, unsupported input variants, and source drift.

Test accurate parsing of shot IDs, scene grouping, durations, timecodes, FPS, dialogue/lip-sync markers, and audio-bus frame ranges; exact preservation of raw rows and unresolved values; missing-asset reporting without placeholder generation; no source mutation; workspace authorization, session/Origin/Host checks, path containment, resource limits, and redacted errors; IndexedDB migration/rollback; and Projects, Scenes & Shots, Timeline, mobile, and accessibility behavior. Do not claim test success until checks actually run in CI or the local builder environment.

### 6. Builder routing after Owner review
- **Grok Build:** native-source adapter, schema validation, workspace inspect/import preview and commit operations, fingerprinting, security tests, synthetic fixture, and import-service integration.
- **Antigravity:** Projects-page preview/confirmation UI, missing/unset/unknown badges, scene/shot reconciliation UI, mobile accessibility, and Playwright E2E coverage.
- Keep file ownership and PR slices separate. Do not have both builders edit the same files concurrently. Builder dispatch begins only after Owner acceptance and the exact [UNKNOWN] decisions are resolved or explicitly deferred.

## Open Questions / Unknowns
1. What source-file naming convention identifies the current/approved version of each shot, and where is lock status recorded, if anywhere? [UNKNOWN]
2. Is there a canonical project title/ID/status file in actual user projects beyond the public templates inspected here? [UNKNOWN]
3. Can a shot list contain multiple independent scene tables with repeated scene labels, and what is the authoritative ordering rule when identifiers or order are missing? [UNKNOWN]
4. Should import preview/commit be separate workspace-scoped endpoints or extensions to the existing workspace inspect operation? [UNKNOWN]
5. Should missing/malformed FPS block import, or remain a warning while frame-derived calculations stay disabled? Recommended default: import metadata, preserve unresolved FPS, and disable frame-based operations until resolved.
6. Which source fields should be editable after import, and which should remain read-only provenance? Recommended default: source snapshot remains immutable; edits occur only in Studio's active copy.
7. Is native export required for the first import milestone? Recommended answer: no; defer until a native writer/schema is specified and verified.
8. Does the optional localFolderPath field have current runtime use that must be migrated before replacing it with opaque workspace_id? [UNKNOWN]
