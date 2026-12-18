import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useStudio } from '../../app/useStudio'
import { EmptyState } from '../../components/EmptyState/EmptyState'

export function RequireProject({ children }: { children: ReactNode }) {
  const { activeProject } = useStudio()
  if (!activeProject) {
    return (
      <EmptyState
        title="Select a project"
        description="Open or create a project to use this section. Project context stays active while you navigate."
        action={
          <Link to="/projects" style={{ color: 'var(--accent)' }}>
            Go to Projects
          </Link>
        }
      />
    )
  }
  return children
}