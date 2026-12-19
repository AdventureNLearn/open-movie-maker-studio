/**
 * Workspace-relative plate paths only.
 * Rejects host filesystem paths so public fixtures and UI never carry C:\... or home directories.
 */

const WINDOWS_DRIVE = /^[A-Za-z]:[\\/]/
const UNC = /^\\\\|^\/\//

export function assertWorkspaceRelativePath(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  if (WINDOWS_DRIVE.test(trimmed)) {
    throw new PathError('Plate path must not be a Windows drive path (C:\\...). Use a workspace-relative posix path.')
  }
  if (UNC.test(trimmed)) {
    throw new PathError('Plate path must not be a UNC or protocol-relative path. Use a workspace-relative posix path.')
  }
  if (trimmed.startsWith('/')) {
    throw new PathError('Plate path must not be absolute. Use a workspace-relative posix path such as clips/CUT-01.mp4.')
  }
  if (trimmed.includes('\\')) {
    throw new PathError('Plate path must use posix separators (/), not backslashes.')
  }
  if (trimmed.includes('\0')) {
    throw new PathError('Plate path contains an invalid null character.')
  }

  const parts = trimmed.split('/').filter((part, index) => !(index === 0 && part === '.'))
  if (parts.some((part) => part === '..')) {
    throw new PathError('Plate path must not contain ".." segments.')
  }
  if (parts.some((part) => part === '')) {
    throw new PathError('Plate path must not contain empty segments.')
  }
  return parts.join('/')
}

export class PathError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PathError'
  }
}

export function commonClipsDirectory(platePaths: Array<string | null>): string {
  const firstSegments = platePaths
    .filter((p): p is string => Boolean(p))
    .map((p) => p.split('/')[0])
    .filter((segment): segment is string => Boolean(segment))
  if (firstSegments.length > 0 && firstSegments.every((segment) => segment === firstSegments[0])) {
    return firstSegments[0]
  }
  return 'clips'
}
