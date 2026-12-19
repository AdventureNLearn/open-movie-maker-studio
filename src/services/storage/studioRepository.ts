import type { Asset } from '../../domain/asset'
import type { CutManifestRecord } from '../../domain/cut-manifest'
import type { Project } from '../../domain/project'
import { defaultRenderSettings, type RenderSettings } from '../../domain/render-settings'
import type { Scene } from '../../domain/scene'
import type { Shot } from '../../domain/shot'
import {
  deleteRecord,
  getAllFromStore,
  getByIndex,
  getRecord,
  putRecord,
} from './db'

export class StudioRepository {
  async listProjects(): Promise<Project[]> {
    const all = await getAllFromStore<Project>('projects')
    return all
      .filter((p) => p.status !== 'archived')
      .sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))
  }

  async listAllProjectsIncludingArchived(): Promise<Project[]> {
    const all = await getAllFromStore<Project>('projects')
    return all.sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))
  }

  async saveProject(project: Project): Promise<void> {
    await putRecord('projects', project)
  }

  async getProject(id: string): Promise<Project | undefined> {
    return getRecord<Project>('projects', id)
  }

  async listScenes(projectId: string): Promise<Scene[]> {
    const scenes = await getByIndex<Scene>('scenes', 'byProject', projectId)
    return scenes.sort((a, b) => a.order - b.order)
  }

  async saveScene(scene: Scene): Promise<void> {
    await putRecord('scenes', scene)
  }

  async deleteScene(sceneId: string): Promise<void> {
    await deleteRecord('scenes', sceneId)
  }

  async listShots(projectId: string): Promise<Shot[]> {
    const shots = await getByIndex<Shot>('shots', 'byProject', projectId)
    return shots.sort((a, b) => a.order - b.order)
  }

  async listShotsForScene(sceneId: string): Promise<Shot[]> {
    const shots = await getByIndex<Shot>('shots', 'byScene', sceneId)
    return shots.sort((a, b) => a.order - b.order)
  }

  async saveShot(shot: Shot): Promise<void> {
    await putRecord('shots', shot)
  }

  async deleteShot(shotId: string): Promise<void> {
    await deleteRecord('shots', shotId)
  }

  async listAssets(projectId: string): Promise<Asset[]> {
    return getByIndex<Asset>('assets', 'byProject', projectId)
  }

  async saveAsset(asset: Asset): Promise<void> {
    await putRecord('assets', asset)
  }

  async deleteAsset(assetId: string): Promise<void> {
    await deleteRecord('assets', assetId)
  }

  async getRenderSettings(projectId: string): Promise<RenderSettings> {
    const existing = await getRecord<RenderSettings>('renderSettings', projectId)
    return existing ?? defaultRenderSettings(projectId)
  }

  async saveRenderSettings(settings: RenderSettings): Promise<void> {
    await putRecord('renderSettings', settings)
  }

  async getCutManifest(projectId: string): Promise<CutManifestRecord | undefined> {
    return getRecord<CutManifestRecord>('cutManifests', projectId)
  }

  async saveCutManifest(record: CutManifestRecord): Promise<void> {
    await putRecord('cutManifests', record)
  }

  async deleteCutManifest(projectId: string): Promise<void> {
    await deleteRecord('cutManifests', projectId)
  }

  async deleteProjectData(projectId: string): Promise<void> {
    const scenes = await this.listScenes(projectId)
    const shots = await this.listShots(projectId)
    const assets = await this.listAssets(projectId)
    await Promise.all([
      ...scenes.map((s) => deleteRecord('scenes', s.id)),
      ...shots.map((s) => deleteRecord('shots', s.id)),
      ...assets.map((a) => deleteRecord('assets', a.id)),
      deleteRecord('renderSettings', projectId),
      deleteRecord('cutManifests', projectId),
      deleteRecord('projects', projectId),
    ])
  }
}

export const studioRepository = new StudioRepository()