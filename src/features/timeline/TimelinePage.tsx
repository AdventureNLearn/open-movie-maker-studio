import { useMemo } from 'react'
import { useStudio } from '../../app/useStudio'
import { Panel } from '../../components/Panel/Panel'
import { PreviewMonitor } from '../preview/PreviewMonitor'
import { RequireProject } from '../shared/RequireProject'
import { CutManifestPanel } from './CutManifestPanel'
import styles from './TimelinePage.module.css'

const PX_PER_SECOND = 48
const UNSET_WIDTH_PX = 72

type Block = {
  id: string
  label: string
  seconds: number | null
  start: number
  track: 'video' | 'dialogue' | 'music' | 'sfx'
}

const TRACKS = ['video', 'dialogue', 'music', 'sfx'] as const
const TRACK_LABELS: Record<Block['track'], string> = {
  video: 'Video / shots',
  dialogue: 'Dialogue',
  music: 'Music',
  sfx: 'Sound effects',
}
const TRACK_EMPTY: Record<Block['track'], string> = {
  video: 'No shots yet. Add shots on Scenes & Shots.',
  dialogue: 'No dialogue references on any shot.',
  music: 'Music tracks are not modeled in this milestone.',
  sfx: 'Sound-effect tracks are not modeled in this milestone.',
}
export function TimelinePage() {
  return (
    <RequireProject>
      <TimelineWorkspace />
    </RequireProject>
  )
}

function TimelineWorkspace() {
  const { scenes, shots, activeProject } = useStudio()

  const { blocks, totalSeconds, unsetCount } = useMemo(() => {
    const items: Block[] = []
    let cursor = 0
    let unset = 0
    for (const scene of scenes) {
      const sceneShots = shots.filter((s) => s.sceneId === scene.id).sort((a, b) => a.order - b.order)
      for (const shot of sceneShots) {
        const seconds = shot.durationSeconds ?? null
        if (seconds === null) unset += 1
        items.push({ id: shot.id, label: `${scene.identifier}/${shot.identifier}`, seconds, start: cursor, track: 'video' })
        if (shot.dialogueRef) {
          items.push({ id: `${shot.id}-dlg`, label: shot.dialogueRef, seconds, start: cursor, track: 'dialogue' })
        }
        if (seconds !== null) cursor += seconds
      }
    }
    return { blocks: items, totalSeconds: cursor, unsetCount: unset }
  }, [scenes, shots])

  const laneWidth = Math.max(totalSeconds * PX_PER_SECOND + UNSET_WIDTH_PX * (unsetCount + 1), 480)
  const ticks = Array.from({ length: Math.floor(laneWidth / PX_PER_SECOND / 5) + 1 }, (_, i) => i * 5)

  return (
    <div className={styles.stack}>
      <PreviewMonitor />
      <CutManifestPanel />
      <Panel title="Timeline scaffold">
        <p className={styles.muted}>
          {activeProject?.isSample
            ? 'Sample project: demo timing shown below comes from sample metadata.'
            : 'Derived from shot metadata only — not frame-accurate editing or export.'}
        </p>
        <p className={styles.muted}>
          Total program duration (shots with a duration): {totalSeconds.toFixed(2)}s
          {unsetCount > 0 ? ` · ${unsetCount} shot${unsetCount === 1 ? '' : 's'} with duration not set (excluded)` : ''}
        </p>
        <div className={styles.timelineScroll} role="region" aria-label="Timeline tracks" tabIndex={0}>
          <div className={styles.inner} style={{ width: `calc(8.5rem + ${laneWidth}px)` }}>
            <div className={styles.track} aria-hidden="true">
              <div className={styles.trackLabel}>Seconds</div>
              <div className={styles.ruler}>
                {ticks.map((t) => (
                  <span key={t} className={styles.tick} style={{ left: `${t * PX_PER_SECOND}px` }}>
                    {t}s
                  </span>
                ))}
              </div>
            </div>
            {TRACKS.map((track) => (
              <TrackRow key={track} track={track} blocks={blocks.filter((b) => b.track === track)} />
            ))}
          </div>
        </div>
      </Panel>
    </div>
  )
}

function TrackRow({ track, blocks }: { track: Block['track']; blocks: Block[] }) {
  return (
    <div className={styles.track}>
      <div className={styles.trackLabel}>{TRACK_LABELS[track]}</div>
      <div className={styles.trackLane}>
        {blocks.length === 0 ? (
          <span className={styles.emptyTrack}>{TRACK_EMPTY[track]}</span>
        ) : (
          blocks.map((block) => {
            const unset = block.seconds === null
            return (
              <div
                key={block.id}
                className={unset ? styles.blockUnset : styles.block}
                style={{
                  left: `${block.start * PX_PER_SECOND}px`,
                  width: `${unset ? UNSET_WIDTH_PX : Math.max(block.seconds! * PX_PER_SECOND - 2, 24)}px`,
                }}
                title={
                  unset
                    ? `${block.label} · duration not set`
                    : `${block.label} · ${block.seconds}s · start ${block.start.toFixed(2)}s`
                }
              >
                {block.label}
                {unset ? ' (duration not set)' : ''}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}