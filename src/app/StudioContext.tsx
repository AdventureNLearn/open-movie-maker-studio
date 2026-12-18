import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createAsset, type Asset, type AssetCategory } from '../domain/asset'
import { createProject, type Project } from '../domain/project'
import {
  clampFps,
  defaultRenderSettings,
  type RenderSettings,
  type ResolutionPreset,
} from '../domain/render-settings'
import { createScene, type Scene } from '../domain/scene'
import { createShot, type Shot } from '../domain/shot'
import { studioRepository } from '../services/storage/studioRepository'
import { StudioContext, type StudioContextValue } from './studioContextCore'

const LAST_PROJECT_KEY = 'omms:lastProjectId'

export function StudioProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [archivedProjects, setArchivedProjects] = useState<Project[]>([])
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [scenes, setScenes] = useState<Scene[]>([])
  const [shots, setShots] = useState<Shot[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [renderSettings, setRenderSettings] = useState<RenderSettings | null>(null)

  const loadProjectBundle = useCallback(async (projectId: string) => {
    const [p, s, sh, a, rs] = await Promise.all([
      studioRepository.getProject(projectId),
      studioRepository.listScenes(projectId),
      studioRepository.listShots(projectId),
      studioRepository.listAssets(projectId),
      studioRepository.getRenderSettings(projectId),
    ])
    if (!p) {
      setActiveProjectId(null)
      localStorage.removeItem(LAST_PROJECT_KEY)
      return
    }
    setScenes(s)
    setShots(sh)
    setAssets(a)
    setRenderSettings(rs)
  }, [])

  const refresh = useCallback(async () => {
    setError(null)
    const list = await studioRepository.listProjects()
    setProjects(list)
    setArchivedProjects((await studioRepository.listAllProjectsIncludingArchived()).filter((p) => p.status === 'archived'))
    if (activeProjectId) {
      await loadProjectBundle(activeProjectId)
    }
  }, [activeProjectId, loadProjectBundle])

  useEffect(() => {
    void (async () => {
      try {
        const list = await studioRepository.listProjects()
        setProjects(list)
        setArchivedProjects((await studioRepository.listAllProjectsIncludingArchived()).filter((p) => p.status === 'archived'))
        const last = localStorage.getItem(LAST_PROJECT_KEY)
        if (last && list.some((p) => p.id === last)) {
          setActiveProjectId(last)
          await loadProjectBundle(last)
        }
      } catch {
        setError('Could not load local project data. Check browser storage permissions.')
      } finally {
        setLoading(false)
      }
    })()
  }, [loadProjectBundle])

  const openProject = useCallback(
    async (id: string) => {
      const project = await studioRepository.getProject(id)
      if (!project || project.status === 'archived') return
      const now = new Date().toISOString()
      const updated = { ...project, lastOpenedAt: now, updatedAt: now }
      await studioRepository.saveProject(updated)
      setActiveProjectId(id)
      localStorage.setItem(LAST_PROJECT_KEY, id)
      await loadProjectBundle(id)
      await refresh()
    },
    [loadProjectBundle, refresh],
  )

  const createNewProject = useCallback(
    async (name: string) => {
      const project = createProject(name)
      await studioRepository.saveProject(project)
      await studioRepository.saveRenderSettings(defaultRenderSettings(project.id))
      await openProject(project.id)
      return project
    },
    [openProject],
  )

  const createDemoProject = useCallback(async () => {
    const project = createProject('Demo: Neutral sample production', { isSample: true, seriesLabel: 'Sample' })
    await studioRepository.saveProject(project)
    await studioRepository.saveRenderSettings({
      ...defaultRenderSettings(project.id),
      audioDurationSeconds: 12,
    })
    const scene = createScene(project.id, 0, 'SC01', 'Opening beat')
    await studioRepository.saveScene(scene)
    const shotA = createShot(project.id, scene.id, 0, 'SH01')
    shotA.durationSeconds = 4
    shotA.description = 'Establishing view (demo metadata only)'
    const shotB = createShot(project.id, scene.id, 1, 'SH02')
    shotB.durationSeconds = 8
    shotB.description = 'Dialogue block (demo metadata only)'
    shotB.lipSync = true
    await studioRepository.saveShot(shotA)
    await studioRepository.saveShot(shotB)
    const asset = createAsset(project.id, 'Placeholder rig', 'characters')
    asset.licenseNotes = 'Original generic sample'
    await studioRepository.saveAsset(asset)
    await openProject(project.id)
    return project
  }, [openProject])

  const renameProject = useCallback(
    async (id: string, name: string) => {
      const project = await studioRepository.getProject(id)
      if (!project) return
      const updated = { ...project, name: name.trim(), updatedAt: new Date().toISOString() }
      await studioRepository.saveProject(updated)
      await refresh()
    },
    [refresh],
  )

  const archiveProject = useCallback(
    async (id: string) => {
      const project = await studioRepository.getProject(id)
      if (!project) return
      const updated: Project = {
        ...project,
        status: 'archived',
        updatedAt: new Date().toISOString(),
      }
      await studioRepository.saveProject(updated)
      if (activeProjectId === id) {
        setActiveProjectId(null)
        setScenes([])
        setShots([])
        setAssets([])
        setRenderSettings(null)
        localStorage.removeItem(LAST_PROJECT_KEY)
      }
      await refresh()
    },
    [activeProjectId, refresh],
  )

  const restoreProject = useCallback(
    async (id: string) => {
      const project = await studioRepository.getProject(id)
      if (!project || project.status !== 'archived') return
      await studioRepository.saveProject({ ...project, status: 'draft', updatedAt: new Date().toISOString() })
      await refresh()
    },
    [refresh],
  )

  const addScene = useCallback(
    async (identifier: string, title: string) => {
      if (!activeProjectId) return
      const order = scenes.length
      const scene = createScene(activeProjectId, order, identifier, title)
      await studioRepository.saveScene(scene)
      await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, scenes.length, loadProjectBundle],
  )

  const updateScene = useCallback(
    async (scene: Scene) => {
      await studioRepository.saveScene(scene)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle],
  )

  const removeScene = useCallback(
    async (sceneId: string) => {
      const related = shots.filter((s) => s.sceneId === sceneId)
      await Promise.all(related.map((s) => studioRepository.deleteShot(s.id)))
      await studioRepository.deleteScene(sceneId)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle, shots],
  )

  const reorderScene = useCallback(
    async (sceneId: string, direction: 'up' | 'down') => {
      const idx = scenes.findIndex((s) => s.id === sceneId)
      if (idx < 0) return
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= scenes.length) return
      const a = scenes[idx]
      const b = scenes[swapIdx]
      await studioRepository.saveScene({ ...a, order: b.order })
      await studioRepository.saveScene({ ...b, order: a.order })
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle, scenes],
  )

  const addShot = useCallback(
    async (sceneId: string, identifier: string) => {
      if (!activeProjectId) return
      const inScene = shots.filter((s) => s.sceneId === sceneId)
      const shot = createShot(activeProjectId, sceneId, inScene.length, identifier)
      await studioRepository.saveShot(shot)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle, shots],
  )

  const updateShot = useCallback(
    async (shot: Shot) => {
      await studioRepository.saveShot(shot)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle],
  )

  const removeShot = useCallback(
    async (shotId: string) => {
      await studioRepository.deleteShot(shotId)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle],
  )

  const reorderShot = useCallback(
    async (shotId: string, direction: 'up' | 'down') => {
      const shot = shots.find((s) => s.id === shotId)
      if (!shot) return
      const inScene = shots.filter((s) => s.sceneId === shot.sceneId).sort((a, b) => a.order - b.order)
      const idx = inScene.findIndex((s) => s.id === shotId)
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= inScene.length) return
      const a = inScene[idx]
      const b = inScene[swapIdx]
      await studioRepository.saveShot({ ...a, order: b.order })
      await studioRepository.saveShot({ ...b, order: a.order })
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle, shots],
  )

  const addAsset = useCallback(
    async (name: string, category: AssetCategory) => {
      if (!activeProjectId) return
      const asset = createAsset(activeProjectId, name, category)
      await studioRepository.saveAsset(asset)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle],
  )

  const updateAsset = useCallback(
    async (asset: Asset) => {
      await studioRepository.saveAsset(asset)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle],
  )

  const removeAsset = useCallback(
    async (assetId: string) => {
      await studioRepository.deleteAsset(assetId)
      if (activeProjectId) await loadProjectBundle(activeProjectId)
    },
    [activeProjectId, loadProjectBundle],
  )

  const updateRenderSettings = useCallback(
    async (patch: Partial<RenderSettings>) => {
      if (!activeProjectId || !renderSettings) return
      const next: RenderSettings = {
        ...renderSettings,
        ...patch,
        projectId: activeProjectId,
        outputFps: patch.outputFps !== undefined ? clampFps(patch.outputFps) : renderSettings.outputFps,
        resolution: (patch.resolution as ResolutionPreset | undefined) ?? renderSettings.resolution,
        audioDurationSeconds:
          patch.audioDurationSeconds !== undefined
            ? patch.audioDurationSeconds
            : renderSettings.audioDurationSeconds,
      }
      await studioRepository.saveRenderSettings(next)
      setRenderSettings(next)
    },
    [activeProjectId, renderSettings],
  )

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? null,
    [projects, activeProjectId],
  )

  const value: StudioContextValue = {
    loading,
    error,
    projects,
    archivedProjects,
    activeProjectId,
    activeProject,
    scenes,
    shots,
    assets,
    renderSettings,
    refresh,
    createNewProject,
    createDemoProject,
    openProject,
    renameProject,
    archiveProject,
    restoreProject,
    addScene,
    updateScene,
    removeScene,
    reorderScene,
    addShot,
    updateShot,
    removeShot,
    reorderShot,
    addAsset,
    updateAsset,
    removeAsset,
    updateRenderSettings,
  }

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}
