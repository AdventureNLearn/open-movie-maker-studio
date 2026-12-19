import type { CutManifest, CutValidationResult } from '../../domain/cut-manifest'
import type { ResolutionPreset } from '../../domain/render-settings'
import { parseAndValidateCutsCsv } from '../cuts/validateCutManifest'
import { commonClipsDirectory } from '../cuts/paths'
import {
  buildEngineArgv,
  defaultCommandContext,
  type EngineCommand,
  type EngineCommandContext,
} from './engineContract'
import { shotListMarkdownFromCuts } from './shotListFromCuts'

export type EnginePlanInput = {
  manifest: CutManifest
  resolution: ResolutionPreset
  engineRootToken?: string
  projectRootToken?: string
  shotsRel?: string
  clipsRel?: string
  audioManifestRel?: string
  audioRootRel?: string
  outRel?: string
}

export type EnginePlan = {
  check: EngineCommand
  assemble: EngineCommand
  context: EngineCommandContext
  shotListMarkdown: string
}

export type EngineRunResult = {
  ran: false
  status: 'not_connected'
  kind: 'check' | 'assemble'
  message: string
}

export type EngineAdapter = {
  readonly id: string
  readonly connected: boolean
  validateCsv(text: string, options?: { fileName?: string; isSample?: boolean }): CutValidationResult
  createPlan(input: EnginePlanInput): EnginePlan
  runCheck(input: EnginePlanInput): EngineRunResult
  runAssemble(input: EnginePlanInput): EngineRunResult
}

export function parseResolution(preset: ResolutionPreset): { width: number; height: number } {
  const [width, height] = preset.split('x').map((part) => Number.parseInt(part, 10))
  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    throw new Error(`Unsupported resolution preset '${preset}'`)
  }
  return { width, height }
}

export function planFromManifest(input: EnginePlanInput): EnginePlan {
  const { width, height } = parseResolution(input.resolution)
  const clipsRel = input.clipsRel ?? commonClipsDirectory(input.manifest.cuts.map((cut) => cut.platePath))
  const context = defaultCommandContext({
    engineRootToken: input.engineRootToken,
    projectRootToken: input.projectRootToken,
    shotsRel: input.shotsRel,
    clipsRel,
    audioManifestRel: input.audioManifestRel,
    audioRootRel: input.audioRootRel,
    outRel: input.outRel,
    width,
    height,
    fps: input.manifest.fps,
  })
  return {
    check: buildEngineArgv('check', context),
    assemble: buildEngineArgv('assemble', context),
    context,
    shotListMarkdown: shotListMarkdownFromCuts(input.manifest),
  }
}

const NOT_CONNECTED =
  'Local rendering companion is not connected. Studio generated the command and validated the cut manifest locally; it did not run Open Movie Machine.'

export class DisconnectedEngineAdapter implements EngineAdapter {
  readonly id = 'disconnected'
  readonly connected = false

  validateCsv(text: string, options?: { fileName?: string; isSample?: boolean }): CutValidationResult {
    return parseAndValidateCutsCsv(text, options)
  }

  createPlan(input: EnginePlanInput): EnginePlan {
    return planFromManifest(input)
  }

  runCheck(input: EnginePlanInput): EngineRunResult {
    this.createPlan(input)
    return { ran: false, status: 'not_connected', kind: 'check', message: NOT_CONNECTED }
  }

  runAssemble(input: EnginePlanInput): EngineRunResult {
    this.createPlan(input)
    return { ran: false, status: 'not_connected', kind: 'assemble', message: NOT_CONNECTED }
  }
}

export const engineAdapter: EngineAdapter = new DisconnectedEngineAdapter()
