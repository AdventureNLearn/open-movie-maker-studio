import { describe, expect, it } from 'vitest'
import { parseCsv } from './parseCutsCsv'

describe('parseCsv', () => {
  it('skips comments and blank lines', () => {
    const result = parseCsv('# comment\n\ncut_id,fps\nCUT-01,24\n')
    expect(result.errors).toEqual([])
    expect(result.table?.headers).toEqual(['cut_id', 'fps'])
    expect(result.table?.rows).toHaveLength(1)
    expect(result.table?.rows[0].values.cut_id).toBe('CUT-01')
  })

  it('parses quoted fields with commas', () => {
    const result = parseCsv('cut_id,note\nCUT-01,"hello, world"\n')
    expect(result.table?.rows[0].values.note).toBe('hello, world')
  })

  it('reports column count mismatches', () => {
    const result = parseCsv('a,b\n1\n')
    expect(result.table).toBeNull()
    expect(result.errors[0]?.message).toMatch(/Expected 2 columns/)
  })

  it('rejects an empty file', () => {
    const result = parseCsv('   ')
    expect(result.table).toBeNull()
    expect(result.errors[0]?.message).toMatch(/empty/)
  })
})
