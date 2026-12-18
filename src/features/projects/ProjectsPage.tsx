import { useState, type FormEvent } from 'react'
import { useStudio } from '../../app/useStudio'
import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import styles from './ProjectsPage.module.css'

export function ProjectsPage() {
  const {
    projects,
    activeProjectId,
    createNewProject,
    openProject,
    renameProject,
    archiveProject,
    restoreProject,
    archivedProjects,
    error,
  } = useStudio()
  const [name, setName] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const onCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaveError(null)
    try {
      await createNewProject(name.trim())
      setName('')
    } catch {
      setSaveError('Could not save project metadata. Check browser storage.')
    }
  }

  return (
    <div className={styles.stack}>
      {(error || saveError) && <p role="alert">{error ?? saveError}</p>}
      <Panel title="Create project">
        <form className={styles.form} onSubmit={(e) => void onCreate(e)}>
          <label htmlFor="project-name">Project name</label>
          <div className={styles.row}>
            <input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Neutral production title"
              required
            />
            <button type="submit">Create</button>
          </div>
        </form>
      </Panel>

      <Panel title="Projects">
        {projects.length === 0 ? (
          <p className={styles.muted}>No active projects. Create one above.</p>
        ) : (
          <ul className={styles.list}>
            {projects.map((p) => (
              <li key={p.id} className={styles.card}>
                <ProjectRow
                  project={p}
                  isActive={p.id === activeProjectId}
                  onOpen={() => void openProject(p.id)}
                  onRename={(next: string) => void renameProject(p.id, next)}
                  onArchive={() => {
                    if (window.confirm(`Archive “${p.name}”? It will be hidden from the project list. You can restore it from “Show archived”.`)) {
                      void archiveProject(p.id)
                    }
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Archived projects">
        <button type="button" aria-expanded={showArchived} onClick={() => setShowArchived((v) => !v)}>
          {showArchived ? 'Hide archived' : `Show archived (${archivedProjects.length})`}
        </button>
        {showArchived ? (
          archivedProjects.length === 0 ? (
            <p className={styles.muted}>No archived projects.</p>
          ) : (
            <ul className={styles.list}>
              {archivedProjects.map((p) => (
                <li key={p.id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <div>
                      <strong>{p.name}</strong> <StatusBadge label="Archived" tone="warning" />
                    </div>
                    <button type="button" onClick={() => void restoreProject(p.id)}>
                      Restore {p.name}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </Panel>
    </div>
  )
}

function ProjectRow({
  project,
  isActive,
  onOpen,
  onRename,
  onArchive,
}: {
  project: {
    id: string
    name: string
    seriesLabel?: string
    status: string
    isSample: boolean
    updatedAt: string
    localFolderPath?: string
  }
  isActive: boolean
  onOpen: () => void
  onRename: (name: string) => void
  onArchive: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(project.name)

  return (
    <div className={styles.cardInner}>
      <div className={styles.cardHeader}>
        <div>
          <strong>{project.name}</strong>{' '}
          {project.isSample ? <StatusBadge label="Sample" tone="accent" /> : null}
          <StatusBadge label={project.status === 'active' ? 'Active' : project.status === 'draft' ? 'Draft' : 'Archived'} tone="neutral" />
          {isActive ? <StatusBadge label="Open" tone="accent" /> : null}
        </div>
        <span className={styles.muted}>Updated {new Date(project.updatedAt).toLocaleString()}</span>
      </div>
      <p className={styles.muted}>
        Series: {project.seriesLabel || '—'} · Local folder: Not linked to a local folder
      </p>
      <div className={styles.actions}>
        <button type="button" onClick={onOpen}>
          Open
        </button>
        <button type="button" onClick={() => setEditing((v) => !v)}>
          Rename
        </button>
        <button type="button" onClick={onArchive}>
          Archive
        </button>
      </div>
      {editing ? (
        <form
          className={styles.row}
          onSubmit={(e) => {
            e.preventDefault()
            onRename(draft)
            setEditing(false)
          }}
        >
          <input value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Project rename" />
          <button type="submit">Save</button>
        </form>
      ) : null}
    </div>
  )
}