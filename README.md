# Open Movie Maker Studio

Browser-based, **local-first** workspace for organizing animated productions. This repository is the **Studio application** — a UI and workflow orchestrator. Rendering is **not connected** in v0.1.0.

- **Engine / template:** [AdventureNLearn/open-movie-machine](https://github.com/AdventureNLearn/open-movie-machine)
- **Specification handoff:** [docs/studio-handoff/](docs/studio-handoff/) (from engine branch `studio-app-prototype` @ `2a62718`)
- **Governance:** [docs/GOVERNANCE.md](docs/GOVERNANCE.md) — Owner ecosystem governance remains authoritative for cross-repository decisions; Studio is the standalone public application.

## Status (v0.1.0)

- Milestone **1:** dashboard shell, navigation, project metadata, IndexedDB persistence
- Milestone **2:** scenes/shots, asset catalog, timeline scaffold, session preview, 24–200 FPS planning control
- Milestone **3+:** local rendering companion (not implemented)

## Requirements

- Node.js 20+ (LTS recommended)
- npm 10+

## Commands

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

## Privacy

No account or cloud upload is required. Project metadata stays in **IndexedDB** in your browser. Preview media is **session-only** when you explicitly pick a file.

## License

- Application code: Apache-2.0 (`LICENSE`)
- Documentation (including `docs/`): CC BY 4.0 (`LICENSE-DOCS.md`)

User-created media and private production material are not covered by these licenses.