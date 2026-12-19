# Governance — Open Movie Maker Studio

## Authority

| Layer | Role |
|-------|------|
| **Owner ecosystem governance** (private) | Source of cross-repository production requirements and owner decisions for the Movie Maker / Machine family. Not required to build or run Studio. |
| **Owner (AdventureNLearn)** | Repository creation, permissions, scope, merge/release approval, and canonical contracts. |
| **Open Movie Machine** (public engine) | Reusable template and local scripts; changes only via separate engine workstreams. |
| **Studio** (this repository) | Browser UI and workflow orchestrator; local-first metadata; no rendering until a companion is integrated. |

If Studio behavior conflicts with an owner-approved ecosystem decision, implementation stops until the conflict is resolved in review.

## Implementation contributor

The primary coding workspace implements milestones on feature branches, with tests and build reports. It does not merge to the default branch, publish releases, or modify the engine without owner approval.

## Requirements traceability

Baseline specification: [docs/studio-handoff/](studio-handoff/) (from Open Movie Machine `studio-app-prototype` at commit `2a62718`).

| Milestone | Acceptance (summary) | Automated checks |
|-----------|-------------------|------------------|
| M1 Shell | Navigation, projects CRUD, IndexedDB persistence, honest empty states | Vitest + Playwright smoke |
| M2 Workspace | Scenes/shots/assets, timeline scaffold, preview, 24–200 FPS editor, render disabled | Domain unit tests + Playwright |
| M3+ | Companion integration per ENGINE-INTEGRATION.md | Frontend CUTS.csv adapter + command generation only; companion not connected |

## License split

- Application **code**: Apache-2.0 (`LICENSE`)
- **Documentation** (including `docs/` and handoff copies): CC BY 4.0 (`LICENSE-DOCS.md`)
- User media and private production material are **not** licensed under these grants.