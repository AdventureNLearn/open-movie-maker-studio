import { FPS_MAX, FPS_MIN } from './render-settings'

export const CUT_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/

export type AudioFlag = 'audio' | 'silent'
export type PlateStatus = 'ready' | 'missing'

export type CutRow = {
  cutId: string
  frameBudget: number
  fps: number
  durationSeconds: number
  audio: AudioFlag
  platePath: string | null
  plateStatus: PlateStatus
  sourceRow: number
}

export type CutManifest = {
  cuts: CutRow[]
  fps: number
  isSample: boolean
  fileName: string
}

export type CutManifestRecord = {
  projectId: string
  fileName: string
  sourceText: string
  loadedAt: string
  isSample: boolean
}

export type CutIssueSeverity = 'error' | 'warning'

export type CutIssue = {
  severity: CutIssueSeverity
  code: string
  message: string
  row?: number
  cutId?: string
}

export type CutManifestTotals = {
  cutCount: number
  totalFrames: number
  totalDurationSeconds: number
  readyPlates: number
  missingPlates: number
  audioCuts: number
  silentCuts: number
  fps: number | null
}

export type CutValidationResult = {
  manifest: CutManifest | null
  issues: CutIssue[]
  totals: CutManifestTotals
}

export function isValidFpsForCuts(value: number): boolean {
  return Number.isInteger(value) && value >= FPS_MIN && value <= FPS_MAX
}

/** Match Open Movie Machine `int(round(length_s * fps))` for typical positive durations. */
export function expectedFrameBudget(durationSeconds: number, fps: number): number {
  return Math.round(durationSeconds * fps)
}

export function durationFromFrameBudget(frameBudget: number, fps: number): number {
  return frameBudget / fps
}

export function emptyTotals(): CutManifestTotals {
  return {
    cutCount: 0,
    totalFrames: 0,
    totalDurationSeconds: 0,
    readyPlates: 0,
    missingPlates: 0,
    audioCuts: 0,
    silentCuts: 0,
    fps: null,
  }
}

export function summarizeCuts(cuts: CutRow[]): CutManifestTotals {
  if (cuts.length === 0) return emptyTotals()
  return {
    cutCount: cuts.length,
    totalFrames: cuts.reduce((sum, cut) => sum + cut.frameBudget, 0),
    totalDurationSeconds: cuts.reduce((sum, cut) => sum + cut.durationSeconds, 0),
    readyPlates: cuts.filter((cut) => cut.plateStatus === 'ready').length,
    missingPlates: cuts.filter((cut) => cut.plateStatus === 'missing').length,
    audioCuts: cuts.filter((cut) => cut.audio === 'audio').length,
    silentCuts: cuts.filter((cut) => cut.audio === 'silent').length,
    fps: cuts[0]?.fps ?? null,
  }
}

export function formatRuntime(frames: number, fps: number): string {
  if (!Number.isFinite(frames) || !Number.isFinite(fps) || fps <= 0) return '—'
  const seconds = frames / fps
  const minutes = Math.floor(seconds / 60)
  const rem = seconds - minutes * 60
  return `${minutes}:${rem.toFixed(3).padStart(6, '0')}`
}
