import {
  CUT_ID_PATTERN,
  expectedFrameBudget,
  isValidFpsForCuts,
  summarizeCuts,
  type AudioFlag,
  type CutIssue,
  type CutManifest,
  type CutRow,
  type CutValidationResult,
  type PlateStatus,
} from '../../domain/cut-manifest'
import { parseCsv } from './parseCutsCsv'
import { PathError, assertWorkspaceRelativePath } from './paths'

const HEADER_ALIASES: Record<string, CanonicalColumn> = {
  cut_id: 'cut_id',
  cut: 'cut_id',
  shot_id: 'cut_id',
  shot: 'cut_id',
  frame_budget: 'frame_budget',
  frames: 'frame_budget',
  frame_count: 'frame_budget',
  fps: 'fps',
  frame_rate: 'fps',
  duration_seconds: 'duration_seconds',
  duration_s: 'duration_seconds',
  duration: 'duration_seconds',
  sec: 'duration_seconds',
  seconds: 'duration_seconds',
  audio: 'audio',
  audio_flag: 'audio',
  plate_path: 'plate_path',
  plate: 'plate_path',
  clip_path: 'plate_path',
  clip: 'plate_path',
  plate_status: 'plate_status',
  status: 'plate_status',
}

type CanonicalColumn =
  | 'cut_id'
  | 'frame_budget'
  | 'fps'
  | 'duration_seconds'
  | 'audio'
  | 'plate_path'
  | 'plate_status'

const REQUIRED_COLUMNS: CanonicalColumn[] = [
  'cut_id',
  'frame_budget',
  'fps',
  'duration_seconds',
  'audio',
  'plate_status',
]

const FRAME_MATCH_EPSILON = 1e-6

export function parseAndValidateCutsCsv(
  text: string,
  options?: { fileName?: string; isSample?: boolean },
): CutValidationResult {
  const fileName = options?.fileName?.trim() || 'CUTS.csv'
  const isSample = options?.isSample ?? false
  const parsed = parseCsv(text)
  if (!parsed.table) {
    return {
      manifest: null,
      issues: parsed.errors.map((err) => ({
        severity: 'error' as const,
        code: 'csv_parse',
        message: err.message,
        row: err.lineNumber,
      })),
      totals: summarizeCuts([]),
    }
  }

  const issues: CutIssue[] = []
  const columnMap = mapHeaders(parsed.table.headers, issues)
  if (REQUIRED_COLUMNS.some((col) => !columnMap[col])) {
    return {
      manifest: null,
      issues,
      totals: summarizeCuts([]),
    }
  }

  const cuts: CutRow[] = []
  const seenIds = new Map<string, number>()

  for (const row of parsed.table.rows) {
    const get = (col: CanonicalColumn) => {
      const header = columnMap[col]
      return header ? (row.values[header] ?? '').trim() : ''
    }
    const cutId = get('cut_id')
    if (!cutId) {
      issues.push({
        severity: 'error',
        code: 'missing_cut_id',
        message: 'cut_id is required.',
        row: row.lineNumber,
      })
      continue
    }
    if (!CUT_ID_PATTERN.test(cutId)) {
      issues.push({
        severity: 'error',
        code: 'invalid_cut_id',
        message: `cut_id '${cutId}' must match ${CUT_ID_PATTERN}.`,
        row: row.lineNumber,
        cutId,
      })
    }
    const prev = seenIds.get(cutId)
    if (prev !== undefined) {
      issues.push({
        severity: 'error',
        code: 'duplicate_cut_id',
        message: `Duplicate cut_id '${cutId}' (also on line ${prev}).`,
        row: row.lineNumber,
        cutId,
      })
    } else {
      seenIds.set(cutId, row.lineNumber)
    }

    const fps = parseIntegerField(get('fps'), 'fps', row.lineNumber, cutId, issues)
    const frameBudget = parseIntegerField(
      get('frame_budget'),
      'frame_budget',
      row.lineNumber,
      cutId,
      issues,
    )
    const durationSeconds = parseNumberField(
      get('duration_seconds'),
      'duration_seconds',
      row.lineNumber,
      cutId,
      issues,
    )
    const audio = parseAudioFlag(get('audio'), row.lineNumber, cutId, issues)
    const plateStatus = parsePlateStatus(get('plate_status'), row.lineNumber, cutId, issues)
    let platePath: string | null = null
    const rawPath = get('plate_path')
    try {
      platePath = rawPath ? assertWorkspaceRelativePath(rawPath) : null
    } catch (err) {
      issues.push({
        severity: 'error',
        code: 'unsafe_plate_path',
        message: err instanceof PathError ? err.message : 'Invalid plate_path.',
        row: row.lineNumber,
        cutId,
      })
    }

    if (fps !== null && !isValidFpsForCuts(fps)) {
      issues.push({
        severity: 'error',
        code: 'fps_out_of_range',
        message: `fps ${fps} is outside the supported 24–200 integer range.`,
        row: row.lineNumber,
        cutId,
      })
    }
    if (frameBudget !== null && frameBudget <= 0) {
      issues.push({
        severity: 'error',
        code: 'non_positive_frames',
        message: `frame_budget must be a positive integer, got ${frameBudget}.`,
        row: row.lineNumber,
        cutId,
      })
    }
    if (durationSeconds !== null && !(durationSeconds > 0)) {
      issues.push({
        severity: 'error',
        code: 'non_positive_duration',
        message: `duration_seconds must be greater than 0, got ${durationSeconds}.`,
        row: row.lineNumber,
        cutId,
      })
    }
    if (fps !== null && isValidFpsForCuts(fps) && frameBudget !== null && durationSeconds !== null && durationSeconds > 0) {
      const expected = expectedFrameBudget(durationSeconds, fps)
      if (expected !== frameBudget) {
        issues.push({
          severity: 'error',
          code: 'frame_budget_mismatch',
          message: `frame_budget ${frameBudget} does not match duration_seconds ${durationSeconds} × fps ${fps} (expected ${expected}).`,
          row: row.lineNumber,
          cutId,
        })
      } else if (Math.abs(durationSeconds * fps - frameBudget) > FRAME_MATCH_EPSILON) {
        issues.push({
          severity: 'error',
          code: 'frame_budget_mismatch',
          message: `duration_seconds ${durationSeconds} × fps ${fps} is ${durationSeconds * fps}, which is not exactly frame_budget ${frameBudget}.`,
          row: row.lineNumber,
          cutId,
        })
      }
    }
    if (plateStatus === 'ready' && !platePath) {
      issues.push({
        severity: 'error',
        code: 'ready_without_plate',
        message: `Cut '${cutId}' is marked ready but plate_path is empty.`,
        row: row.lineNumber,
        cutId,
      })
    }
    if (plateStatus === 'missing') {
      issues.push({
        severity: 'warning',
        code: 'missing_plate',
        message: `Cut '${cutId}' has no ready plate; Open Movie Machine will use a slate card if assembled.`,
        row: row.lineNumber,
        cutId,
      })
    }

    if (
      fps === null ||
      frameBudget === null ||
      durationSeconds === null ||
      audio === null ||
      plateStatus === null
    ) {
      continue
    }

    cuts.push({
      cutId,
      frameBudget,
      fps,
      durationSeconds,
      audio,
      platePath,
      plateStatus,
      sourceRow: row.lineNumber,
    })
  }

  const fpsValues = new Set(cuts.map((cut) => cut.fps))
  if (fpsValues.size > 1) {
    issues.push({
      severity: 'error',
      code: 'mixed_fps',
      message: `All cuts in a manifest must share one fps. Found: ${[...fpsValues].join(', ')}.`,
    })
  }

  const hasErrors = issues.some((issue) => issue.severity === 'error')
  const manifest: CutManifest | null =
    !hasErrors && cuts.length > 0
      ? {
          cuts,
          fps: cuts[0].fps,
          isSample,
          fileName,
        }
      : null

  return {
    manifest,
    issues,
    totals: summarizeCuts(manifest ? manifest.cuts : []),
  }
}

function mapHeaders(
  headers: string[],
  issues: CutIssue[],
): Partial<Record<CanonicalColumn, string>> {
  const map: Partial<Record<CanonicalColumn, string>> = {}
  for (const header of headers) {
    const canonical = HEADER_ALIASES[header]
    if (!canonical) continue
    if (map[canonical]) {
      issues.push({
        severity: 'error',
        code: 'duplicate_column',
        message: `Column '${canonical}' is mapped more than once.`,
      })
      continue
    }
    map[canonical] = header
  }
  for (const required of REQUIRED_COLUMNS) {
    if (!map[required]) {
      issues.push({
        severity: 'error',
        code: 'missing_column',
        message: `CUTS.csv is missing required column '${required}'.`,
      })
    }
  }
  return map
}

function parseIntegerField(
  raw: string,
  field: string,
  row: number,
  cutId: string,
  issues: CutIssue[],
): number | null {
  if (!raw) {
    issues.push({
      severity: 'error',
      code: 'missing_number',
      message: `${field} is required.`,
      row,
      cutId,
    })
    return null
  }
  if (!/^[+-]?\d+$/.test(raw)) {
    issues.push({
      severity: 'error',
      code: 'invalid_integer',
      message: `${field} must be an integer, got '${raw}'.`,
      row,
      cutId,
    })
    return null
  }
  return Number.parseInt(raw, 10)
}

function parseNumberField(
  raw: string,
  field: string,
  row: number,
  cutId: string,
  issues: CutIssue[],
): number | null {
  if (!raw) {
    issues.push({
      severity: 'error',
      code: 'missing_number',
      message: `${field} is required.`,
      row,
      cutId,
    })
    return null
  }
  const value = Number(raw)
  if (!Number.isFinite(value)) {
    issues.push({
      severity: 'error',
      code: 'invalid_number',
      message: `${field} must be a finite number, got '${raw}'.`,
      row,
      cutId,
    })
    return null
  }
  return value
}

function parseAudioFlag(
  raw: string,
  row: number,
  cutId: string,
  issues: CutIssue[],
): AudioFlag | null {
  const value = raw.toLowerCase()
  if (value === 'audio' || value === 'silent') return value
  issues.push({
    severity: 'error',
    code: 'invalid_audio_flag',
    message: `audio must be 'audio' or 'silent', got '${raw || '(empty)'}'.`,
    row,
    cutId,
  })
  return null
}

function parsePlateStatus(
  raw: string,
  row: number,
  cutId: string,
  issues: CutIssue[],
): PlateStatus | null {
  const value = raw.toLowerCase()
  if (value === 'ready' || value === 'missing') return value
  issues.push({
    severity: 'error',
    code: 'invalid_plate_status',
    message: `plate_status must be 'ready' or 'missing', got '${raw || '(empty)'}'.`,
    row,
    cutId,
  })
  return null
}
