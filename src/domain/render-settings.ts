export const FPS_MIN = 24
export const FPS_MAX = 200
export const FPS_PRESETS = [24, 30, 48, 60, 90, 120, 144, 200] as const

export type ResolutionPreset = '1280x720' | '1920x1080' | '3840x2160'

export type RenderSettings = {
  projectId: string
  outputFps: number
  resolution: ResolutionPreset
  audioDurationSeconds?: number
}

export function defaultRenderSettings(projectId: string): RenderSettings {
  return {
    projectId,
    outputFps: 24,
    resolution: '1920x1080',
  }
}

export function clampFps(value: number): number {
  if (!Number.isFinite(value)) return FPS_MIN
  return Math.min(FPS_MAX, Math.max(FPS_MIN, Math.round(value)))
}

export function isValidFpsInteger(value: number): boolean {
  return Number.isInteger(value) && value >= FPS_MIN && value <= FPS_MAX
}

export function estimateFrameCount(durationSeconds: number | undefined, fps: number): number | null {
  if (durationSeconds === undefined || !Number.isFinite(durationSeconds) || durationSeconds < 0) {
    return null
  }
  const safeFps = clampFps(fps)
  return Math.ceil(durationSeconds * safeFps)
}

export function workloadRelativeTo24Fps(fps: number): number {
  return clampFps(fps) / FPS_MIN
}

export function audioDurationUnchangedByFps(audioSeconds: number | undefined): number | undefined {
  return audioSeconds
}