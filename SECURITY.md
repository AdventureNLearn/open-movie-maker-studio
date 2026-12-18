# Security policy

## Reporting

Report vulnerabilities privately to the repository owner. Do not file public issues with exploit details.

## Local-first (v0.1.0)

- No accounts, telemetry, or cloud upload required.
- Project metadata is stored in the browser (IndexedDB) unless the user exports it.
- Media preview is user-initiated and stays in the browser session; media is not written to IndexedDB.

## Out of scope for this milestone

The local rendering companion is not shipped yet. Do not expose privileged APIs until ENGINE-INTEGRATION.md is implemented and reviewed.