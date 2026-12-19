import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { getCompanionLabel, getCompanionState } from '../../services/engine/companionStatus'
import styles from './SettingsPage.module.css'

export function SettingsPage() {
  const companion = getCompanionState()

  return (
    <div className={styles.stack}>
      <Panel title="Application">
        <ul className={styles.list}>
          <li>
            Version <strong>0.1.0</strong> (frontend + cut-manifest adapter; companion not connected)
          </li>
          <li>Theme: dark workspace (system tokens)</li>
          <li>
            Rendering companion: <StatusBadge label={getCompanionLabel(companion)} tone="warning" />
          </li>
        </ul>
      </Panel>
      <Panel title="Privacy">
        <p className={styles.muted}>
          No accounts, analytics, or cloud upload are required. Project metadata uses IndexedDB in this browser. Media
          previews are session-only unless you pick a file locally.
        </p>
      </Panel>
      <Panel title="Documentation">
        <p>
          Handoff specification: <code>docs/studio-handoff/</code>
        </p>
        <p>
          Governance: <code>docs/GOVERNANCE.md</code>
        </p>
        <p>
          Engine dependency:{' '}
          <a href="https://github.com/AdventureNLearn/open-movie-machine" rel="noopener noreferrer">
            AdventureNLearn/open-movie-machine
          </a>
        </p>
        <p>
          Cut manifest + adapter: <code>docs/CUT-MANIFEST.md</code>
        </p>
      </Panel>
    </div>
  )
}