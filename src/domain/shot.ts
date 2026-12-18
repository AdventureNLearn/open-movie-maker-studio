import { createId } from './ids'

export type Shot = {
  id: string
  sceneId: string
  projectId: string
  order: number
  identifier: string
  durationSeconds?: number
  description: string
  cameraNotes: string
  dialogueRef: string
  lipSync: boolean
  assetRefs: string[]
  clipState: 'planned' | 'reference' | 'missing'
}

export function createShot(
  projectId: string,
  sceneId: string,
  order: number,
  identifier: string,
): Shot {
  return {
    id: createId('shot'),
    sceneId,
    projectId,
    order,
    identifier: identifier.trim(),
    description: '',
    cameraNotes: '',
    dialogueRef: '',
    lipSync: false,
    assetRefs: [],
    clipState: 'planned',
  }
}