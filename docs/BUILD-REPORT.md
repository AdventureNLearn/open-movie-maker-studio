# Build report — Open Movie Maker Studio v0.1.0

**Date:** 2026-12-18 (ET)  
**Repository:** `open-movie-maker-studio`  
**Handoff baseline:** [open-movie-machine @ `2a62718`](https://github.com/AdventureNLearn/open-movie-machine/tree/2a62718af7b6c01bc2d897f1669d43797c2a4643/studio-handoff)  
**GitHub target:** `AdventureNLearn/open-movie-maker-studio` (not created at build time — push this tree when the Owner establishes the repo)

## Milestone coverage

| Milestone | Status | Notes |
|-----------|--------|-------|
| M0 Bootstrap | Ready for Owner push | Governance, licenses, handoff copy under `docs/studio-handoff/`, README, PR template |
| M1 Shell + projects | Done | 8 destinations, responsive shell, IndexedDB project metadata |
| M2 Workspace | Done | Scenes/shots, assets, timeline scaffold, session preview, 24–200 FPS planning control |
| M3 Companion | Planned | Render disabled; queue/QC honest empty states; boundary plan in `docs/MILESTONE-3-PLAN.md` |

## Authority

- **Owner ecosystem governance** remains the private authority for cross-repository decisions (documented in `docs/GOVERNANCE.md`).
- **Studio** builds standalone without access to any private repository; no private production assets are bundled.
- **Open Movie Machine** unchanged on `main`; engine consumed by reference only.

## Automated verification

| Command | Result |
|---------|--------|
| `npm run typecheck` | Pass |
| `npm run lint` | Pass |
| `npm run test` | Pass (6 tests) |
| `npm run build` | Pass |
| `npm run test:e2e` | Pass (3 ran, 1 skipped desktop-only mobile-drawer case on chromium) |
| Public-release hygiene audit | **Pass** (no local paths, private names, emails, or secrets) |

## Known limitations (intentional)

- Rendering companion **not connected**; primary render button disabled.
- No simulated jobs, progress, or QC passes.
- Timeline is metadata-derived scaffold, not a full NLE.
- Archive hides projects locally; no restore UI yet.
- Local folder linking waits for Milestone 3.

## Proposed changes for Owner review (before default-branch merge)

1. Create public repo `AdventureNLearn/open-movie-maker-studio` and push this workspace.
2. Confirm Apache-2.0 + CC BY 4.0 split (`LICENSE-DOCS.md` and `NOTICE` updated for Studio).
3. Enable branch protection + owner review using `.github/pull_request_template.md`.
4. Review `.github/workflows/ci.yml` mirroring `typecheck`, `lint`, `test`, `build`, and Chromium `test:e2e` (no secrets).
5. Defer Milestone 3 implementation until M1–M2 acceptance is explicit.

## How to run locally

```bash
cd open-movie-maker-studio
npm install
npm run dev
```