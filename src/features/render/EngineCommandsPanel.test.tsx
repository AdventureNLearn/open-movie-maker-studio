import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioContext, type StudioContextValue } from '../../app/studioContextCore'
import { parseAndValidateCutsCsv } from '../../services/cuts/validateCutManifest'
import { SAMPLE_CUTS_CSV } from '../../services/cuts/sampleCuts'
import { EngineCommandsPanel } from './EngineCommandsPanel'

function renderPanel() {
  const parsed = parseAndValidateCutsCsv(SAMPLE_CUTS_CSV, { isSample: true })
  const value = {
    cutManifest: parsed.manifest,
    cutManifestIssues: parsed.issues,
    renderSettings: { projectId: 'p1', outputFps: 24, resolution: '1920x1080' },
  } as unknown as StudioContextValue
  render(
    <StudioContext.Provider value={value}>
      <EngineCommandsPanel />
    </StudioContext.Provider>,
  )
}

afterEach(cleanup)

describe('EngineCommandsPanel', () => {
  it('shows the dry-run check command and does not claim a connected run', () => {
    renderPanel()
    const commands = screen.getAllByText(/build_episode\.py/)
    expect(commands.some((node) => node.textContent?.includes('--dry-run'))).toBe(true)
    expect(commands.some((node) => node.textContent?.includes('{engineRoot}'))).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Validate via adapter (check)' }))
    expect(screen.getByText(/did not run Open Movie Machine/)).toBeInTheDocument()
    expect(screen.getAllByText('Not connected').length).toBeGreaterThan(0)
  })
})
