import { describe, expect, it } from 'vitest'
import { parseAndValidateCutsCsv } from '../../services/cuts/validateCutManifest'
import { SAMPLE_CUTS_CSV } from '../../services/cuts/sampleCuts'
import { cutManifestQcChecks } from './cutManifestChecks'

describe('cutManifestQcChecks', () => {
  it('stays not-run when no manifest is loaded', () => {
    const checks = cutManifestQcChecks({ hasRecord: false, manifest: null, issues: [] })
    expect(checks.every((check) => check.label === 'Not run')).toBe(true)
  })

  it('reports sample plate inventory without marking engine assembly as passed', () => {
    const result = parseAndValidateCutsCsv(SAMPLE_CUTS_CSV, { isSample: true })
    const checks = cutManifestQcChecks({
      hasRecord: true,
      manifest: result.manifest,
      issues: result.issues,
    })
    expect(checks.find((check) => check.id === 'cuts-parse')?.label).toBe('Passed')
    expect(checks.find((check) => check.id === 'cuts-frames')?.label).toBe('Passed')
    expect(checks.find((check) => check.id === 'cuts-plates')?.label).toBe('1 missing plate')
    expect(checks.find((check) => check.id === 'engine-assembly')?.label).toBe('Not run')
  })
})
