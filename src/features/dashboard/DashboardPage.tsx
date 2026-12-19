import { Link } from 'react-router-dom'
import { useStudio } from '../../app/useStudio'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { getCompanionLabel, getCompanionState } from '../../services/engine/companionStatus'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
  const { projects, loading, error, createDemoProject, openProject } = useStudio()
  const companion = getCompanionState()

  if (loading) return <p>Loading local projects…</p>
  if (error) return <p role="alert">{error}</p>

  const recent = projects.slice(0, 5)

  return (
    <div className={styles.stack}>
      <Panel title="Engine connection">
        <p>
          Rendering companion: <StatusBadge label={getCompanionLabel(companion)} tone="warning" />
        </p>
        <p className={styles.muted}>
          The studio stores project metadata locally and can validate a CUTS.csv cut manifest in the browser. Rendering,
          queue progress, and output paths require a local companion. No jobs are shown until real job data exists.
        </p>
      </Panel>

      <Panel
        title="Recent projects"
        aside={
          <Link to="/projects" className={styles.link}>
            View all
          </Link>
        }
      >
        {recent.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create a project to organize scenes, shots, assets, and render settings. Everything stays in your browser unless you export it later."
            action={<DemoActions createDemoProject={createDemoProject} />}
          />
        ) : (
          <ul className={styles.list}>
            {recent.map((p) => (
              <li key={p.id}>
                <button type="button" className={styles.projectBtn} onClick={() => void openProject(p.id)}>
                  <span>
                    {p.name} {p.isSample ? <StatusBadge label="Sample" tone="accent" /> : null}
                  </span>
                  <span className={styles.muted}>Opened {new Date(p.lastOpenedAt).toLocaleString()}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Next steps">
        <ol className={styles.checklist}>
          <li>Create or open a project</li>
          <li>Load a CUTS.csv cut manifest on Timeline (or the labeled sample)</li>
          <li>Review ready vs missing plates and copy the Open Movie Machine check command</li>
          <li>Connect a local companion when Milestone 3 is approved — Studio will not run assembly itself</li>
        </ol>
      </Panel>
    </div>
  )
}

function DemoActions({ createDemoProject }: { createDemoProject: () => Promise<unknown> }) {
  return (
    <div className={styles.actions}>
      <Link className={styles.primary} to="/projects">
        Create project
      </Link>
      <button type="button" className={styles.secondary} onClick={() => void createDemoProject()}>
        Load labeled demo project
      </button>
    </div>
  )
}