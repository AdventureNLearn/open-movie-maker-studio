import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StudioContext, type StudioContextValue } from '../../app/studioContextCore'
import { parseAndValidateCutsCsv } from '../../services/cuts/validateCutManifest'
import { SAMPLE_CUTS_CSV } from '../../services/cuts/sampleCuts'
import { CutManifestPanel } from './CutManifestPanel'

function renderPanel(value: Partial<StudioContextValue>) {
  const parsed = parseAndValidateCutsCsv(SAMPLE_CUTS_CSV, { isSample: true })
  const base = {
    loading: false,
    error: null,
    cutManifest: parsed.manifest,
    cutManifestRecord: {
      projectId: 'p1',
      fileName: 'CUTS.csv',
      sourceText: SAMPLE_CUTS_CSV,
      loadedAt: '2026-01-01T00:00:00.000Z',
      isSample: true,
    },
    cutManifestIssues: parsed.issues,
    cutManifestError: null,
    renderSettings: { projectId: 'p1', outputFps: 24, resolution: '1920x1080' },
    loadCutManifestText: vi.fn(),
    loadSampleCutManifest: vi.fn(),
    clearCutManifest: vi.fn(),
  } as unknown as StudioContextValue
  render(
    <StudioContext.Provider value={{ ...base, ...value }}>
      <CutManifestPanel />
    </StudioContext.Provider>,
  )
  return { ...base, ...value }
}

afterEach(cleanup)

describe('CutManifestPanel', () => {
  it('shows cut-by-cut ready vs missing plates and exact frame totals', () => {
    renderPanel({})
    expect(screen.getByText('CUT-01')).toBeInTheDocument()
    expect(screen.getByText('CUT-02')).toBeInTheDocument()
    expect(screen.getAllByText('Ready').length).toBeGreaterThan(0)
    expect(screen.getByText('Missing plate')).toBeInTheDocument()
    expect(screen.getByText('360')).toBeInTheDocument()
    expect(screen.getByText('1920x1080')).toBeInTheDocument()
    expect(screen.getByText('24 fps')).toBeInTheDocument()
    expect(screen.getByText('Sample data')).toBeInTheDocument()
  })

  it('loads the sample fixture from the panel action', () => {
    const ctx = renderPanel({})
    fireEvent.click(screen.getByRole('button', { name: 'Load sample CUTS.csv' }))
    expect(ctx.loadSampleCutManifest).toHaveBeenCalled()
  })
})
