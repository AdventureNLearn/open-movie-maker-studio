import { createId } from './ids'

export type AssetCategory =
  | 'characters'
  | 'backgrounds'
  | 'props'
  | 'audio'
  | 'fonts'

export type Asset = {
  id: string
  projectId: string
  name: string
  category: AssetCategory
  source: string
  licenseNotes: string
  attribution: string
  tags: string[]
}

export const ASSET_CATEGORY_LABELS: Record<AssetCategory, string> = {
  characters: 'Characters / rigs',
  backgrounds: 'Backgrounds / environments',
  props: 'Props',
  audio: 'Audio',
  fonts: 'Fonts & resources',
}

export function createAsset(projectId: string, name: string, category: AssetCategory): Asset {
  return {
    id: createId('asset'),
    projectId,
    name: name.trim(),
    category,
    source: '',
    licenseNotes: '',
    attribution: '',
    tags: [],
  }
}