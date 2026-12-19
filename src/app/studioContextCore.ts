import { createContext } from 'react'
import type { Asset, AssetCategory } from '../domain/asset'
import type { CutIssue, CutManifest, CutManifestRecord } from '../domain/cut-manifest'
import type { Project } from '../domain/project'
import type { RenderSettings } from '../domain/render-settings'
import type { Scene } from '../domain/scene'
import type { Shot } from '../domain/shot'

export type StudioContextValue = {
  loading: boolean
  error: string | null
  projects: Project[]
  archivedProjects: Project[]
  activeProjectId: string | null
  activeProject: Project | null
  scenes: Scene[]
  shots: Shot[]
  assets: Asset[]
  renderSettings: RenderSettings | null
  cutManifestRecord: CutManifestRecord | null
  cutManifest: CutManifest | null
  cutManifestIssues: CutIssue[]
  cutManifestError: string | null
  refresh: () => Promise<void>
  loadCutManifestText: (text: string, options?: { fileName?: string; isSample?: boolean }) => Promise<void>
  loadSampleCutManifest: () => Promise<void>
  clearCutManifest: () => Promise<void>
  createNewProject: (name: string) => Promise<Project>
  createDemoProject: () => Promise<Project>
  openProject: (id: string) => Promise<void>
  renameProject: (id: string, name: string) => Promise<void>
  archiveProject: (id: string) => Promise<void>
  restoreProject: (id: string) => Promise<void>
  addScene: (identifier: string, title: string) => Promise<void>
  updateScene: (scene: Scene) => Promise<void>
  removeScene: (sceneId: string) => Promise<void>
  reorderScene: (sceneId: string, direction: 'up' | 'down') => Promise<void>
  addShot: (sceneId: string, identifier: string) => Promise<void>
  updateShot: (shot: Shot) => Promise<void>
  removeShot: (shotId: string) => Promise<void>
  reorderShot: (shotId: string, direction: 'up' | 'down') => Promise<void>
  addAsset: (name: string, category: AssetCategory) => Promise<void>
  updateAsset: (asset: Asset) => Promise<void>
  removeAsset: (assetId: string) => Promise<void>
  updateRenderSettings: (patch: Partial<RenderSettings>) => Promise<void>
}

export const StudioContext = createContext<StudioContextValue | null>(null)

