export type ProjectStatus = 'draft' | 'active' | 'archived'

export type Project = {
  id: string
  name: string
  seriesLabel?: string
  status: ProjectStatus
  isSample: boolean
  createdAt: string
  updatedAt: string
  lastOpenedAt: string
  localFolderPath?: string
}

export function createProject(name: string, options?: { isSample?: boolean; seriesLabel?: string }): Project {
  const now = new Date().toISOString()
  return {
    id: createProjectId(),
    name: name.trim(),
    seriesLabel: options?.seriesLabel?.trim() || undefined,
    status: 'draft',
    isSample: options?.isSample ?? false,
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: now,
  }
}

function createProjectId(): string {
  return `proj_${crypto.randomUUID()}`
}