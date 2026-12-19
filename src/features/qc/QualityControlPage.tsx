import { useStudio } from '../../app/useStudio'
import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { RequireProject } from '../shared/RequireProject'
import { cutManifestQcChecks } from './cutManifestChecks'
import styles from './QualityControlPage.module.css'

const MEDIA_CHECKS = [
  'Expected frame count and duration (encoded output)',
  'Audio/video synchronization',
  'Audio loudness and true peak',
  'Decode validation',
] as const

export function QualityControlPage() {
  return (
    <RequireProject>
      <QcWorkspace />
    </RequireProject>
  )
}

function QcWorkspace() {
  const { cutManifest, cutManifestRecord, cutManifestIssues } = useStudio()
  const cutChecks = cutManifestQcChecks({
    hasRecord: cutManifestRecord !== null,
    manifest: cutManifest,
    issues: cutManifestIssues,
  })

  return (
    <div className={styles.stack}>
      <Panel title="Cut manifest checks">
        <p className={styles.muted}>
          Parse, frame-budget, and plate inventory run locally from CUTS.csv. Engine assembly stays not-run until a
          companion executes Open Movie Machine.
        </p>
        <ul className={styles.list}>
          {cutChecks.map((check) => (
            <li key={check.id}>
              <span>{check.name}</span>
              <StatusBadge label={check.label} tone={check.tone} />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Encoded output checks">
        <p className={styles.muted}>
          These remain not-run until a companion executes real media validation. The UI does not mark them as passed
          without results.
        </p>
        <ul className={styles.list}>
          {MEDIA_CHECKS.map((name) => (
            <li key={name}>
              <span>{name}</span>
              <StatusBadge label="Not run" tone="neutral" />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}