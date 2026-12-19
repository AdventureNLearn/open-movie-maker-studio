import { useEffect, useRef, useState } from 'react'
import { Panel } from '../../components/Panel/Panel'
import styles from './PreviewMonitor.module.css'

type PreviewKind = 'none' | 'image' | 'video'

export function PreviewMonitor() {
  const [kind, setKind] = useState<PreviewKind>('none')
  const [url, setUrl] = useState<string | null>(null)
  const [meta, setMeta] = useState('No preview loaded')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])

  const onPick = (file: File | undefined) => {
    if (!file) return
    if (url) URL.revokeObjectURL(url)
    const nextUrl = URL.createObjectURL(file)
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) {
      URL.revokeObjectURL(nextUrl)
      setUrl(null)
      setKind('none')
      setMeta('Unsupported file type for preview')
      return
    }
    setUrl(nextUrl)
    setKind(isVideo ? 'video' : 'image')
    setMeta(`${file.name} · ${(file.size / 1024).toFixed(1)} KB · session-only preview`)
  }

  const clear = () => {
    if (url) URL.revokeObjectURL(url)
    setUrl(null)
    setKind('none')
    setMeta('No preview loaded')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <Panel title="Preview monitor">
      <p className={styles.muted}>
        Select a local image or video to preview in this session. Media is not saved to project storage.
      </p>
      <input
        ref={inputRef}
        className={styles.fileInput}
        type="file"
        accept="image/*,video/*"
        onChange={(e) => onPick(e.target.files?.[0])}
        aria-label="Choose local media for preview"
      />
      <button type="button" onClick={clear} className={styles.btn}>
        Clear preview
      </button>
      <div className={styles.frame} aria-live="polite">
        {kind === 'image' && url ? <img src={url} alt="Local preview" className={styles.media} /> : null}
        {kind === 'video' && url ? (
          <video src={url} controls className={styles.media}>
            <track kind="captions" />
          </video>
        ) : null}
        {kind === 'none' ? <p className={styles.placeholder}>No preview loaded</p> : null}
        <p className={styles.meta}>{meta}</p>
      </div>
    </Panel>
  )
}