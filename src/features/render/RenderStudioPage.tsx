import { useMemo, useState } from 'react'
import type { ResolutionPreset } from '../../domain/render-settings'
import { useStudio } from '../../app/useStudio'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { getCompanionLabel, getCompanionState } from '../../services/engine/companionStatus'
import { RequireProject } from '../shared/RequireProject'
import { EngineCommandsPanel } from './EngineCommandsPanel'
import { FpsControl } from './FpsControl'
import styles from './RenderStudioPage.module.css'

export function RenderStudioPage() {
  return (
    <RequireProject>
      <RenderEditor />
    </RequireProject>
  )
}

function RenderEditor() {
  const { shots, renderSettings, updateRenderSettings } = useStudio()
  const companion = getCompanionState()
  const [settingsSaved, setSettingsSaved] = useState(false)
  const durationSeconds = useMemo(
    () => shots.reduce((sum, shot) => sum + (shot.durationSeconds ?? 0), 0),
    [shots],
  )

  const saveSettings = async (patch: Parameters<typeof updateRenderSettings>[0]) => {
    await updateRenderSettings(patch)
    setSettingsSaved(true)
  }

  if (!renderSettings) {
    return <EmptyState title="Loading settings" description="Render settings are not available yet." />
  }

  return (
    <div className={styles.stack}>
      <Panel title="Render settings (planning)">
        <FpsControl
          fps={renderSettings.outputFps}
          durationSeconds={durationSeconds}
          audioDurationSeconds={renderSettings.audioDurationSeconds}
          onChange={(fps) => void saveSettings({ outputFps: fps })}
        />
        <label className={styles.field}>
          Resolution (configuration only)
          <select
            value={renderSettings.resolution}
            onChange={(e) => void saveSettings({ resolution: e.target.value as ResolutionPreset })}
          >
            <option value="1280x720">1280×720</option>
            <option value="1920x1080">1920×1080</option>
            <option value="3840x2160">3840×2160</option>
          </select>
        </label>
        <label className={styles.field}>
          Audio duration reference (seconds, authoritative)
          <input
            type="number"
            min={0}
            step={0.001}
            value={renderSettings.audioDurationSeconds ?? ''}
            onChange={(e) =>
              void saveSettings({
                audioDurationSeconds: e.target.value === '' ? undefined : Number(e.target.value),
              })
            }
          />
        </label>
        <p className={styles.savedNote} aria-live="polite">
          {settingsSaved
            ? 'Render settings saved'
            : 'Render settings are stored locally when you adjust controls.'}
        </p>
      </Panel>

      <EngineCommandsPanel />

      <Panel title="Render action">
        <p>
          Companion: <StatusBadge label={getCompanionLabel(companion)} tone="warning" />
        </p>
        <button type="button" disabled className={styles.disabledBtn} title="Rendering companion not connected">
          Rendering companion not connected
        </button>
      </Panel>

      <Panel title="Render queue">
        <EmptyState
          title="No render jobs"
          description="Jobs appear here only when a local companion returns real job data. This milestone does not simulate queue progress."
        />
      </Panel>
    </div>
  )
}