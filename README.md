# Open Movie Maker Studio

Browser-based, **local-first** workspace for organizing animated productions. This repository is the **Studio application** — a UI and workflow orchestrator. Rendering is **not connected** in v0.1.0; Studio can still load a cut manifest and generate Open Movie Machine commands.

- **Engine / template:** [AdventureNLearn/open-movie-machine](https://github.com/AdventureNLearn/open-movie-machine)
- **Cut manifest + adapter:** [docs/CUT-MANIFEST.md](docs/CUT-MANIFEST.md)
- **Specification handoff:** [docs/studio-handoff/](docs/studio-handoff/) (from engine branch `studio-app-prototype` @ `2a62718`)
- **Governance:** [docs/GOVERNANCE.md](docs/GOVERNANCE.md) — Owner ecosystem governance remains authoritative for cross-repository decisions; Studio is the standalone public application.

## Status (v0.1.0)

- Milestone **1:** dashboard shell, navigation, project metadata, IndexedDB persistence
- Milestone **2:** scenes/shots, asset catalog, timeline scaffold, session preview, 24–200 FPS planning control
- **Cut manifest:** parse/validate `CUTS.csv`, show ready vs missing plates, exact frame totals
- **Engine adapter:** generate `scripts/build_episode.py` check (`--dry-run`) and assembly argv; execution stays disconnected
- Milestone **3+:** local rendering companion (not implemented)

## Sample cut manifest

A labeled demo file is at [`src/fixtures/sample-cuts/CUTS.csv`](src/fixtures/sample-cuts/CUTS.csv) (generic placeholders, no production footage). Load it from **Timeline → Load sample CUTS.csv**, or open the labeled demo project from the dashboard.

## Requirements

- Node.js 22+ (LTS recommended)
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

Current license: [MITNC-1.0](LICENSE-MITNC) (LicenseRef-MITNC-1.0).

MITNC-1.0 applies only to eligible original application code and documentation to the extent AdventureNLearn holds relicensing rights. Existing Apache-2.0 and CC BY 4.0 grants, patent grants, attribution and redistribution obligations remain unaffected. Third-party dependencies, contributor material and imported specifications retain their existing licenses and notices. User-created media, project files and private production material are excluded.

Historical and retained licenses:

- Application code: Apache-2.0 (`LICENSE`)
- Documentation (including `docs/`): CC BY 4.0 (`LICENSE-DOCS.md`)

User-created media and private production material are not covered by these licenses.