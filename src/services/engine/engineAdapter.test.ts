import { describe, expect, it } from 'vitest'
import { parseAndValidateCutsCsv } from '../cuts/validateCutManifest'
import { SAMPLE_CUTS_CSV } from '../cuts/sampleCuts'
import { DisconnectedEngineAdapter, engineAdapter, planFromManifest } from './engineAdapter'
import { ENGINE_BUILD_SCRIPT, ENGINE_PYTHON } from './engineContract'

function sampleManifest() {
  const result = parseAndValidateCutsCsv(SAMPLE_CUTS_CSV, { isSample: true })
  if (!result.manifest) throw new Error(result.issues.map((issue) => issue.message).join('; '))
  return result.manifest
}

describe('engine adapter', () => {
  it('builds the Open Movie Machine check command as an argv list with --dry-run', () => {
    const plan = planFromManifest({ manifest: sampleManifest(), resolution: '1920x1080' })
    expect(plan.check.argv[0]).toBe(ENGINE_PYTHON)
    expect(plan.check.argv[1]).toBe('{engineRoot}/scripts/build_episode.py')
    expect(plan.check.argv).toContain('--dry-run')
    expect(plan.check.argv).toEqual(
      expect.arrayContaining([
        '--shots',
        '{projectRoot}/SHOT-LIST.md',
        '--clips',
        '{projectRoot}/clips',
        '--audio-manifest',
        '{projectRoot}/AUDIO-BUS.csv',
        '--out',
        '{projectRoot}/output/episode.mp4',
        '--width',
        '1920',
        '--height',
        '1080',
        '--fps',
        '24',
      ]),
    )
    expect(plan.check.cwdToken).toBe('{engineRoot}')
    expect(plan.check.display).toContain('--dry-run')
  })

  it('builds the assembly command without --dry-run', () => {
    const plan = planFromManifest({ manifest: sampleManifest(), resolution: '3840x2160' })
    expect(plan.assemble.argv).not.toContain('--dry-run')
    expect(plan.assemble.argv).toEqual(
      expect.arrayContaining(['--width', '3840', '--height', '2160', '--fps', '24']),
    )
    expect(plan.assemble.display).not.toMatch(/--dry-run/)
  })

  it('never embeds host paths, backslashes, or private repo names', () => {
    const plan = planFromManifest({ manifest: sampleManifest(), resolution: '1280x720' })
    const blob = `${plan.check.display}\n${plan.assemble.display}\n${plan.shotListMarkdown}`
    expect(blob).not.toMatch(/[A-Za-z]:\\/)
    expect(blob).not.toMatch(/C:\\/)
    expect(blob.toLowerCase()).not.toContain('private-show-name')
    expect(blob).not.toContain(ENGINE_BUILD_SCRIPT.replace('scripts/', 'C:\\'))
    expect(plan.check.argv.join(' ')).toContain('{engineRoot}')
    expect(plan.check.argv.join(' ')).toContain('{projectRoot}')
  })

  it('refuses to run while disconnected and does not claim success', () => {
    const adapter = new DisconnectedEngineAdapter()
    const input = { manifest: sampleManifest(), resolution: '1920x1080' as const }
    const check = adapter.runCheck(input)
    const assemble = adapter.runAssemble(input)
    expect(adapter.connected).toBe(false)
    expect(check.ran).toBe(false)
    expect(check.status).toBe('not_connected')
    expect(assemble.status).toBe('not_connected')
    expect(engineAdapter.id).toBe('disconnected')
  })

  it('generates a 12-column shot list the engine parser can read', () => {
    const plan = planFromManifest({ manifest: sampleManifest(), resolution: '1920x1080' })
    const header = plan.shotListMarkdown.split('\n').find((line) => line.startsWith('| Shot |'))
    expect(header?.split('|').filter((cell) => cell.trim()).length).toBe(12)
    expect(plan.shotListMarkdown).toContain('| CUT-01 |')
    expect(plan.shotListMarkdown).toContain('| CUT-02 |')
    expect(plan.shotListMarkdown).toMatch(/Lip sync/)
  })
})
