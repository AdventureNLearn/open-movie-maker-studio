import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { RequireProject } from '../shared/RequireProject'
import styles from './QualityControlPage.module.css'

const CHECKS = [
  'Expected frame count and duration',
  'Audio/video synchronization',
  'Audio loudness and true peak',
  'Decode validation',
  'Missing media and invalid references',
] as const

export function QualityControlPage() {
  return (
    <RequireProject>
      <div className={styles.stack}>
        <Panel title="Quality checks">
          <p className={styles.muted}>
            Checks remain not-run until a companion executes real media validation. The UI does not mark checks as
            passed without results.
          </p>
          <ul className={styles.list}>
            {CHECKS.map((name) => (
              <li key={name}>
                <span>{name}</span>
                <StatusBadge label="Not run" tone="neutral" />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </RequireProject>
  )
}