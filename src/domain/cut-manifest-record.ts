import type { CutManifestRecord } from './cut-manifest'

export function createCutManifestRecord(
  projectId: string,
  sourceText: string,
  options?: { fileName?: string; isSample?: boolean },
): CutManifestRecord {
  return {
    projectId,
    fileName: options?.fileName?.trim() || 'CUTS.csv',
    sourceText,
    loadedAt: new Date().toISOString(),
    isSample: options?.isSample ?? false,
  }
}
