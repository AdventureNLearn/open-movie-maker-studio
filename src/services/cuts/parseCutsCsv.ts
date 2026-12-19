/** Minimal RFC 4180-style CSV parser. Skips blank lines and `#` comments. */

export type CsvTable = {
  headers: string[]
  rows: Array<{ lineNumber: number; values: Record<string, string> }>
}

export type CsvParseError = {
  lineNumber: number
  message: string
}

export type CsvParseResult = {
  table: CsvTable | null
  errors: CsvParseError[]
}

export function parseCsv(text: string): CsvParseResult {
  const errors: CsvParseError[] = []
  const raw = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  if (raw.trim() === '') {
    return { table: null, errors: [{ lineNumber: 1, message: 'CUTS.csv is empty.' }] }
  }

  const lines = splitCsvLines(raw)
  let header: string[] | null = null
  const rows: CsvTable['rows'] = []

  for (const { lineNumber, fields } of lines) {
    const joined = fields.join('').trim()
    if (joined === '' || joined.startsWith('#')) continue
    if (!header) {
      header = fields.map((h) => normalizeHeader(h))
      if (header.some((h) => h === '')) {
        errors.push({ lineNumber, message: 'Header row contains an empty column name.' })
        return { table: null, errors }
      }
      continue
    }
    if (fields.length !== header.length) {
      errors.push({
        lineNumber,
        message: `Expected ${header.length} columns, found ${fields.length}.`,
      })
      continue
    }
    const values: Record<string, string> = {}
    header.forEach((name, i) => {
      values[name] = fields[i] ?? ''
    })
    rows.push({ lineNumber, values })
  }

  if (!header) {
    return { table: null, errors: [{ lineNumber: 1, message: 'CUTS.csv has no header row.' }] }
  }
  if (rows.length === 0 && errors.length === 0) {
    errors.push({ lineNumber: 1, message: 'CUTS.csv has a header but no cut rows.' })
  }
  if (errors.length > 0) {
    return { table: null, errors }
  }
  return { table: { headers: header, rows }, errors }
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '_')
}

function splitCsvLines(text: string): Array<{ lineNumber: number; fields: string[] }> {
  const result: Array<{ lineNumber: number; fields: string[] }> = []
  let fields: string[] = []
  let field = ''
  let inQuotes = false
  let lineNumber = 1
  let i = 0

  const pushField = () => {
    fields.push(field)
    field = ''
  }
  const pushRow = () => {
    result.push({ lineNumber, fields })
    fields = []
  }

  while (i < text.length) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
        i += 1
        continue
      }
      if (ch === '\n') lineNumber += 1
      field += ch
      i += 1
      continue
    }
    if (ch === '"') {
      inQuotes = true
      i += 1
      continue
    }
    if (ch === ',') {
      pushField()
      i += 1
      continue
    }
    if (ch === '\n') {
      pushField()
      pushRow()
      lineNumber += 1
      i += 1
      continue
    }
    field += ch
    i += 1
  }
  if (inQuotes) {
    // Unclosed quote: still emit the last row so validation can report a useful error.
    pushField()
    pushRow()
  } else if (field.length > 0 || fields.length > 0) {
    pushField()
    pushRow()
  }
  return result
}
