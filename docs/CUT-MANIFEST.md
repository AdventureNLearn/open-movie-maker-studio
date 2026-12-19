# Cut Manifest (`CUTS.csv`) and Engine Adapter

Studio-side contract for loading a cut manifest and mapping it to the public [Open Movie Machine](https://github.com/AdventureNLearn/open-movie-machine) check/assembly CLI. This is **not** a local companion and does **not** execute FFmpeg or Python in the browser.

## CUTS.csv

Canonical columns:

| Column | Required | Meaning |
|---|---|---|
| `cut_id` | yes | File-safe cut/shot id (`[A-Za-z0-9][A-Za-z0-9._-]*`), matching engine shot-id rules |
| `frame_budget` | yes | Positive integer frame count for the cut |
| `fps` | yes | Integer 24–200; **one fps for the whole file** |
| `duration_seconds` | yes | Duration in seconds; must satisfy `frame_budget === round(duration_seconds × fps)` and land on that integer |
| `audio` | yes | `audio` or `silent` |
| `plate_path` | if `ready` | Workspace-relative posix path (`clips/CUT-01.mp4`). No `C:\`, UNC, absolute paths, or `..` |
| `plate_status` | yes | `ready` or `missing` |

Blank lines and `#` comments are ignored. A labeled sample lives at [`src/fixtures/sample-cuts/CUTS.csv`](../src/fixtures/sample-cuts/CUTS.csv).

Missing plates are **warnings**. The engine still assembles using slate cards. Path traversal, mixed fps, and frame-budget mismatch are **errors**.

## Mapping to Open Movie Machine

From an engine clone (`{engineRoot}`) and an episode folder (`{projectRoot}`):

**Check (dry-run, writes nothing):**

```bash
python3 {engineRoot}/scripts/build_episode.py \
  --shots {projectRoot}/SHOT-LIST.md \
  --clips {projectRoot}/clips \
  --audio-manifest {projectRoot}/AUDIO-BUS.csv \
  --audio-root {projectRoot}/audio \
  --out {projectRoot}/output/episode.mp4 \
  --width 1920 --height 1080 --fps 24 \
  --dry-run
```

**Assembly:** the same argv without `--dry-run`.

Studio generates those commands as **argument arrays** (`shell: false`). Tokens are placeholders. Substitute real directories locally; do not paste host home paths into the public repository.

The adapter also generates a 12-column `SHOT-LIST.md` from `CUTS.csv` so `--shots` matches the public engine parser. Fill `AUDIO-BUS.csv` from the engine template when you have audio.

## Adapter seam

`src/services/engine/engineAdapter.ts` is the only UI-facing engine boundary:

- `validateCsv` — parse + validate the manifest in-process
- `createPlan` — check/assembly argv, display string, generated shot list
- `runCheck` / `runAssemble` — disconnected implementation returns `not_connected` and **never** reports success

A future local companion can implement the same interface and invoke the pinned `scripts/build_episode.py` with those argument arrays. See [MILESTONE-3-PLAN.md](MILESTONE-3-PLAN.md).
