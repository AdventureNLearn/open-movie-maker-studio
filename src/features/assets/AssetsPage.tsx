import { useState, type FormEvent } from 'react'
import { ASSET_CATEGORY_LABELS, type Asset, type AssetCategory } from '../../domain/asset'
import { useStudio } from '../../app/useStudio'
import { Panel } from '../../components/Panel/Panel'
import { RequireProject } from '../shared/RequireProject'
import styles from './AssetsPage.module.css'

const CATEGORIES = Object.keys(ASSET_CATEGORY_LABELS) as AssetCategory[]

export function AssetsPage() {
  return (
    <RequireProject>
      <AssetsEditor />
    </RequireProject>
  )
}

function AssetsEditor() {
  const { assets, addAsset, updateAsset, removeAsset } = useStudio()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<AssetCategory>('characters')

  const onAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    void addAsset(name, category)
    setName('')
  }

  return (
    <div className={styles.stack}>
      <Panel title="Add asset metadata">
        <form className={styles.form} onSubmit={onAdd}>
          <label htmlFor="asset-name">Name</label>
          <input id="asset-name" value={name} onChange={(e) => setName(e.target.value)} required />
          <label htmlFor="asset-category">Category</label>
          <select
            id="asset-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as AssetCategory)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {ASSET_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
          <button type="submit">Add asset</button>
        </form>
        <p className={styles.muted}>Editing metadata does not regenerate or import media.</p>
      </Panel>

      <Panel title="Catalog">
        {assets.length === 0 ? (
          <p className={styles.muted}>No assets yet.</p>
        ) : (
          <ul className={styles.list}>
            {assets.map((asset) => (
              <li key={asset.id}>
                <AssetCard
                  asset={asset}
                  onChange={(next) => void updateAsset(next)}
                  onRemove={() => {
                    if (window.confirm('Remove this asset entry?')) void removeAsset(asset.id)
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

function AssetCard({
  asset,
  onChange,
  onRemove,
}: {
  asset: Asset
  onChange: (asset: Asset) => void
  onRemove: () => void
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <strong>
          {asset.name} · {ASSET_CATEGORY_LABELS[asset.category]}
        </strong>
        <button type="button" onClick={onRemove}>
          Remove
        </button>
      </div>
      <label className={styles.field}>
        Source / reference
        <input value={asset.source} onChange={(e) => onChange({ ...asset, source: e.target.value })} />
      </label>
      <label className={styles.field}>
        License notes
        <input
          value={asset.licenseNotes}
          onChange={(e) => onChange({ ...asset, licenseNotes: e.target.value })}
        />
      </label>
      <label className={styles.field}>
        Attribution
        <input
          value={asset.attribution}
          onChange={(e) => onChange({ ...asset, attribution: e.target.value })}
        />
      </label>
      <label className={styles.field}>
        Tags (comma separated)
        <input
          value={asset.tags.join(', ')}
          onChange={(e) =>
            onChange({
              ...asset,
              tags: e.target.value
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            })
          }
        />
      </label>
    </div>
  )
}