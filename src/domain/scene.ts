import { createId } from './ids'

export type Scene = {
  id: string
  projectId: string
  order: number
  identifier: string
  title: string
}

export function createScene(projectId: string, order: number, identifier: string, title: string): Scene {
  return {
    id: createId('scene'),
    projectId,
    order,
    identifier: identifier.trim(),
    title: title.trim(),
  }
}