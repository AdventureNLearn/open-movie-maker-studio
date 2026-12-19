import { describe, expect, it } from 'vitest'
import { SAMPLE_CUTS_CSV } from './sampleCuts'
import { parseAndValidateCutsCsv } from './validateCutManifest'

const HEADER = 'cut_id,frame_budget,fps,duration_seconds,audio,plate_path,plate_status'

function csv(rows: string[]): string {
  return [HEADER, ...rows].join('\n')
}

describe('parseAndValidateCutsCsv', () => {
  it('loads the labeled sample fixture with exact frame totals', () => {
    const result = parseAndValidateCutsCsv(SAMPLE_CUTS_CSV, { fileName: 'CUTS.csv', isSample: true })
    expect(result.issues.filter((issue) => issue.severity === 'error')).toEqual([])
    expect(result.manifest?.isSample).toBe(true)
    expect(result.manifest?.cuts.map((cut) => cut.cutId)).toEqual(['CUT-01', 'CUT-02', 'CUT-03'])
    expect(result.totals.totalFrames).toBe(360)
    expect(result.totals.totalDurationSeconds).toBe(15)
    expect(result.totals.fps).toBe(24)
    expect(result.totals.readyPlates).toBe(2)
    expect(result.totals.missingPlates).toBe(1)
    expect(result.manifest?.cuts[1]?.audio).toBe('audio')
    expect(result.manifest?.cuts[1]?.plateStatus).toBe('missing')
  })

  it('rejects a missing required column', () => {
    const result = parseAndValidateCutsCsv('cut_id,fps\nCUT-01,24\n')
    expect(result.manifest).toBeNull()
    expect(result.issues.some((issue) => issue.code === 'missing_column')).toBe(true)
  })

  it('rejects duplicate cut IDs', () => {
    const result = parseAndValidateCutsCsv(
      csv([
        'CUT-01,96,24,4.000,silent,clips/CUT-01.mp4,ready',
        'CUT-01,96,24,4.000,silent,clips/CUT-01b.mp4,ready',
      ]),
    )
    expect(result.manifest).toBeNull()
    expect(result.issues.some((issue) => issue.code === 'duplicate_cut_id')).toBe(true)
  })

  it('rejects frame-budget mismatch', () => {
    const result = parseAndValidateCutsCsv(csv(['CUT-01,97,24,4.000,silent,clips/CUT-01.mp4,ready']))
    expect(result.manifest).toBeNull()
    const issue = result.issues.find((row) => row.code === 'frame_budget_mismatch')
    expect(issue?.message).toMatch(/expected 96/)
  })

  it('rejects mixed fps across cuts', () => {
    const result = parseAndValidateCutsCsv(
      csv([
        'CUT-01,96,24,4.000,silent,clips/CUT-01.mp4,ready',
        'CUT-02,240,60,4.000,silent,clips/CUT-02.mp4,ready',
      ]),
    )
    expect(result.manifest).toBeNull()
    expect(result.issues.some((issue) => issue.code === 'mixed_fps')).toBe(true)
  })

  it('rejects Windows drive plate paths', () => {
    const result = parseAndValidateCutsCsv(csv(['CUT-01,96,24,4.000,silent,C:\\shows\\CUT-01.mp4,ready']))
    expect(result.manifest).toBeNull()
    expect(result.issues.some((issue) => issue.code === 'unsafe_plate_path')).toBe(true)
  })

  it('rejects parent-directory traversal in plate paths', () => {
    const result = parseAndValidateCutsCsv(csv(['CUT-01,96,24,4.000,silent,../secret/CUT-01.mp4,ready']))
    expect(result.manifest).toBeNull()
    expect(result.issues.some((issue) => issue.code === 'unsafe_plate_path')).toBe(true)
  })

  it('rejects an invalid audio flag', () => {
    const result = parseAndValidateCutsCsv(csv(['CUT-01,96,24,4.000,maybe,clips/CUT-01.mp4,ready']))
    expect(result.issues.some((issue) => issue.code === 'invalid_audio_flag')).toBe(true)
  })

  it('rejects ready plates without a path', () => {
    const result = parseAndValidateCutsCsv(csv(['CUT-01,96,24,4.000,silent,,ready']))
    expect(result.issues.some((issue) => issue.code === 'ready_without_plate')).toBe(true)
  })

  it('warns on missing plates without failing the manifest', () => {
    const result = parseAndValidateCutsCsv(csv(['CUT-01,96,24,4.000,silent,clips/CUT-01.mp4,missing']))
    expect(result.manifest).not.toBeNull()
    expect(result.issues).toEqual([
      expect.objectContaining({ severity: 'warning', code: 'missing_plate' }),
    ])
  })
})
