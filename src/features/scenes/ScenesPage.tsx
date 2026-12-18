import { useState, type FormEvent } from 'react'
import type { Shot } from '../../domain/shot'
import { useStudio } from '../../app/useStudio'
import { Panel } from '../../components/Panel/Panel'
import { RequireProject } from '../shared/RequireProject'
import styles from './ScenesPage.module.css'

export function ScenesPage() {
  return (
    <RequireProject>
      <ScenesEditor />
    </RequireProject>
  )
}

function ScenesEditor() {
  const {
    scenes,
    shots,
    addScene,
    updateScene,
    removeScene,
    reorderScene,
    addShot,
    updateShot,
    removeShot,
    reorderShot,
  } = useStudio()
  const [sceneId, setSceneId] = useState('')
  const [sceneTitle, setSceneTitle] = useState('')

  const onAddScene = (e: FormEvent) => {
    e.preventDefault()
    if (!sceneId.trim()) return
    void addScene(sceneId, sceneTitle || sceneId)
    setSceneId('')
    setSceneTitle('')
  }

  return (
    <div className={styles.stack}>
      <Panel title="Add scene">
        <form className={styles.form} onSubmit={onAddScene}>
          <label htmlFor="scene-id">Scene ID</label>
          <input id="scene-id" value={sceneId} onChange={(e) => setSceneId(e.target.value)} required />
          <label htmlFor="scene-title">Title</label>
          <input id="scene-title" value={sceneTitle} onChange={(e) => setSceneTitle(e.target.value)} />
          <button type="submit">Add scene</button>
        </form>
      </Panel>

      {scenes.map((scene) => {
        const sceneShots = shots.filter((s) => s.sceneId === scene.id).sort((a, b) => a.order - b.order)
        return (
          <Panel key={scene.id} title={`${scene.identifier} — ${scene.title}`}>
            <p className={styles.muted}>Scene metadata only — no rendered media implied.</p>
            <div className={styles.actions}>
              <button type="button" onClick={() => void reorderScene(scene.id, 'up')}>
                Move up
              </button>
              <button type="button" onClick={() => void reorderScene(scene.id, 'down')}>
                Move down
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Remove this scene and its shots?')) void removeScene(scene.id)
                }}
              >
                Remove scene
              </button>
            </div>
            <label className={styles.inline}>
              Title
              <input
                value={scene.title}
                onChange={(e) => void updateScene({ ...scene, title: e.target.value })}
              />
            </label>

            <h3 className={styles.subhead}>Shots</h3>
            <ul className={styles.shotList}>
              {sceneShots.map((shot) => (
                <li key={shot.id}>
                  <ShotEditor
                    shot={shot}
                    onChange={(next) => void updateShot(next)}
                    onRemove={() => {
                      if (window.confirm('Remove this shot?')) void removeShot(shot.id)
                    }}
                    onReorder={(direction) => void reorderShot(shot.id, direction)}
                  />
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                const id = `SH${String(sceneShots.length + 1).padStart(2, '0')}`
                void addShot(scene.id, id)
              }}
            >
              Add shot
            </button>
          </Panel>
        )
      })}
    </div>
  )
}

function ShotEditor({
  shot,
  onChange,
  onRemove,
  onReorder,
}: {
  shot: Shot
  onChange: (shot: Shot) => void
  onRemove: () => void
  onReorder: (dir: 'up' | 'down') => void
}) {
  return (
    <div className={styles.shotCard}>
      <div className={styles.shotHeader}>
        <strong>{shot.identifier}</strong>
        <div className={styles.actions}>
          <button type="button" onClick={() => onReorder('up')}>
            Up
          </button>
          <button type="button" onClick={() => onReorder('down')}>
            Down
          </button>
          <button type="button" onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>
      <label className={styles.inline}>
        Duration (seconds)
        <input
          type="number"
          min={0}
          step={0.01}
          value={shot.durationSeconds ?? ''}
          onChange={(e) =>
            onChange({
              ...shot,
              durationSeconds: e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
        />
      </label>
      <label className={styles.inline}>
        Description
        <textarea value={shot.description} onChange={(e) => onChange({ ...shot, description: e.target.value })} />
      </label>
      <label className={styles.inline}>
        Camera notes
        <textarea value={shot.cameraNotes} onChange={(e) => onChange({ ...shot, cameraNotes: e.target.value })} />
      </label>
      <label className={styles.inline}>
        Dialogue reference
        <input value={shot.dialogueRef} onChange={(e) => onChange({ ...shot, dialogueRef: e.target.value })} />
      </label>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={shot.lipSync}
          onChange={(e) => onChange({ ...shot, lipSync: e.target.checked })}
        />
        Lip-sync required
      </label>
    </div>
  )
}