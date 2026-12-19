import type { CutIssue, CutManifest } from '../../domain/cut-manifest'

export type QcTone = 'neutral' | 'accent' | 'warning' | 'danger'

export type QcCheck = {
  id: string
  name: string
  label: string
  tone: QcTone
}

export function cutManifestQcChecks(input: {
  hasRecord: boolean
  manifest: CutManifest | null
  issues: CutIssue[]
}): QcCheck[] {
  if (!input.hasRecord) {
    return [
      item('cuts-parse', 'Cut manifest parse', 'Not run', 'neutral'),
      item('cuts-frames', 'Frame-budget math', 'Not run', 'neutral'),
      item('cuts-plates', 'Plate inventory', 'Not run', 'neutral'),
      item('engine-assembly', 'Engine assembly / check', 'Not run', 'neutral'),
    ]
  }

  const errors = input.issues.filter((issue) => issue.severity === 'error')
  const parseOk = input.manifest !== null && !errors.some((issue) => issue.code === 'csv_parse')
  const frameErrors = errors.filter((issue) => issue.code === 'frame_budget_mismatch' || issue.code === 'mixed_fps')
  const missing = input.manifest?.cuts.filter((cut) => cut.plateStatus === 'missing').length ?? 0

  return [
    item(
      'cuts-parse',
      'Cut manifest parse',
      parseOk ? 'Passed' : 'Failed',
      parseOk ? 'accent' : 'danger',
    ),
    item(
      'cuts-frames',
      'Frame-budget math',
      !input.manifest ? 'Failed' : frameErrors.length === 0 ? 'Passed' : 'Failed',
      !input.manifest || frameErrors.length > 0 ? 'danger' : 'accent',
    ),
    item(
      'cuts-plates',
      'Plate inventory',
      !input.manifest
        ? 'Not run'
        : missing === 0
          ? 'Ready'
          : `${missing} missing plate${missing === 1 ? '' : 's'}`,
      !input.manifest ? 'neutral' : missing === 0 ? 'accent' : 'warning',
    ),
    item('engine-assembly', 'Engine assembly / check', 'Not run', 'neutral'),
  ]
}

function item(id: string, name: string, label: string, tone: QcTone): QcCheck {
  return { id, name, label, tone }
}
