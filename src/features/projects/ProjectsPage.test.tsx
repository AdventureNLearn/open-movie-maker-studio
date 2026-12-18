import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StudioContext, type StudioContextValue } from '../../app/studioContextCore'
import type { Project } from '../../domain/project'
import { ProjectsPage } from './ProjectsPage'

function project(over: Partial<Project>): Project {
  const now = '2026-01-01T00:00:00.000Z'
  return {
    id: 'p1',
    name: 'Alpha',
    status: 'draft',
    isSample: false,
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: now,
    ...over,
  }
}

function renderPage(value: Partial<StudioContextValue>) {
  const base = {
    loading: false,
    error: null,
    projects: [],
    archivedProjects: [],
    activeProjectId: null,
    createNewProject: vi.fn(),
    openProject: vi.fn(),
    renameProject: vi.fn(),
    archiveProject: vi.fn(),
    restoreProject: vi.fn(),
  } as unknown as StudioContextValue
  const ctx = { ...base, ...value }
  render(
    <StudioContext.Provider value={ctx}>
      <ProjectsPage />
    </StudioContext.Provider>,
  )
  return ctx
}

afterEach(cleanup)

describe('ProjectsPage archive/restore', () => {
  it('shows status badge and hides archived projects until toggled', () => {
    renderPage({ projects: [project({})], archivedProjects: [project({ id: 'p2', name: 'Old', status: 'archived' })] })
    expect(screen.getByText('Draft')).toBeTruthy()
    expect(screen.queryByText('Old')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Show archived \(1\)/ }))
    expect(screen.getByText('Old')).toBeTruthy()
  })

  it('restores an archived project', () => {
    const ctx = renderPage({ archivedProjects: [project({ id: 'p2', name: 'Old', status: 'archived' })] })
    fireEvent.click(screen.getByRole('button', { name: /Show archived/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Restore Old' }))
    expect(ctx.restoreProject).toHaveBeenCalledWith('p2')
  })

  it('shows empty archived state', () => {
    renderPage({})
    fireEvent.click(screen.getByRole('button', { name: /Show archived \(0\)/ }))
    expect(screen.getByText('No archived projects.')).toBeTruthy()
  })
})
