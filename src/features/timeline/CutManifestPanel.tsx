import { useRef, type ChangeEvent } from 'react'
import { useStudio } from '../../app/useStudio'
import { formatRuntime, summarizeCuts } from '../../domain/cut-manifest'
import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import styles from './CutManifestPanel.module.css'

export function CutManifestPanel() {
  const {
    cutManifest,
    cutManifestRecord,
    cutManifestIssues,
    cutManifestError,
    renderSettings,
    loadCutManifestText,
    loadSampleCutManifest,
    clearCutManifest,
  } = useStudio()
  const fileRef = useRef<HTMLInputElement>(null)
  const totals = summarizeCuts(cutManifest?.cuts ?? [])
  const targetFps = cutManifest?.fps ?? renderSettings?.outputFps ?? null
  const resolution = renderSettings?.resolution ?? '1920x1080'

  const onPickFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const text = await file.text()
    await loadCutManifestText(text, { fileName: file.name, isSample: false })
  }

  return (
    <Panel
      title="Cut manifest (CUTS.csv)"
      aside={
        cutManifest?.isSample || cutManifestRecord?.isSample ? (
          <StatusBadge label="Sample data" tone="accent" />
        ) : null
      }
    >
      <div className={styles.stack}>
        <p className={styles.muted}>
          Load a standard cut manifest to show ready vs missing plates, exact frame totals, and the Open Movie
          Machine check/assembly command. Sample data is labeled and contains no production footage.
        </p>
        <div className={styles.actions}>
          <input
            ref={fileRef}
            className={styles.fileInput}
            type="file"
            accept=".csv,text/csv"
            aria-label="Load CUTS.csv file"
            onChange={(event) => void onPickFile(event)}
          />
          <button type="button" onClick={() => fileRef.current?.click()}>
            Load CUTS.csv
          </button>
          <button type="button" onClick={() => void loadSampleCutManifest()}>
            Load sample CUTS.csv
          </button>
          {cutManifestRecord ? (
            <button type="button" onClick={() => void clearCutManifest()}>
              Clear manifest
            </button>
          ) : null}
        </div>

        {cutManifestError ? (
          <p className={styles.alert} role="alert">
            {cutManifestError}
          </p>
        ) : null}

        {!cutManifestRecord ? (
          <p className={styles.muted}>No cut manifest loaded for this project.</p>
        ) : (
          <>
            <div className={styles.totals} aria-label="Cut manifest totals">
              <Stat label="Cuts" value={String(totals.cutCount)} />
              <Stat label="Exact frames" value={cutManifest ? String(totals.totalFrames) : '—'} />
              <Stat
                label="Runtime"
                value={cutManifest && targetFps ? formatRuntime(totals.totalFrames, targetFps) : '—'}
              />
              <Stat label="Target fps" value={targetFps ? `${targetFps} fps` : '—'} />
              <Stat label="Target resolution" value={resolution} />
              <Stat label="Plates ready" value={cutManifest ? String(totals.readyPlates) : '—'} />
              <Stat label="Plates missing" value={cutManifest ? String(totals.missingPlates) : '—'} />
            </div>

            {cutManifest ? (
              <div className={styles.tableWrap} role="region" aria-label="Cut-by-cut status" tabIndex={0}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Cut</th>
                      <th>Frames</th>
                      <th>Duration</th>
                      <th>FPS</th>
                      <th>Audio</th>
                      <th>Plate</th>
                      <th>Path</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cutManifest.cuts.map((cut) => (
                      <tr key={cut.cutId}>
                        <td>{cut.cutId}</td>
                        <td>{cut.frameBudget}</td>
                        <td>{cut.durationSeconds.toFixed(3)}s</td>
                        <td>{cut.fps}</td>
                        <td>
                          <StatusBadge
                            label={cut.audio === 'silent' ? 'Silent' : 'Audio'}
                            tone={cut.audio === 'silent' ? 'neutral' : 'accent'}
                          />
                        </td>
                        <td>
                          <StatusBadge
                            label={cut.plateStatus === 'ready' ? 'Ready' : 'Missing plate'}
                            tone={cut.plateStatus === 'ready' ? 'accent' : 'warning'}
                          />
                        </td>
                        <td>{cut.platePath ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            {cutManifestIssues.length > 0 ? (
              <ul className={styles.issues} aria-label="Cut manifest issues">
                {cutManifestIssues.map((issue, index) => (
                  <li key={`${issue.code}-${index}`}>
                    <StatusBadge
                      label={issue.severity === 'error' ? 'Error' : 'Warning'}
                      tone={issue.severity === 'error' ? 'danger' : 'warning'}
                    />{' '}
                    {issue.row ? `Line ${issue.row}: ` : ''}
                    {issue.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>Manifest validated. Missing plates are warnings, not parse errors.</p>
            )}
          </>
        )}
      </div>
    </Panel>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
    </div>
  )
}
