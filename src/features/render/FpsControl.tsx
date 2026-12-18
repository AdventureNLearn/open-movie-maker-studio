import { useId, useState } from 'react'
import {
  FPS_MAX,
  FPS_MIN,
  FPS_PRESETS,
  clampFps,
  estimateFrameCount,
  isValidFpsInteger,
  workloadRelativeTo24Fps,
} from '../../domain/render-settings'
import styles from './FpsControl.module.css'

export function FpsControl({
  fps,
  durationSeconds,
  audioDurationSeconds,
  onChange,
}: {
  fps: number
  durationSeconds?: number
  audioDurationSeconds?: number
  onChange: (fps: number) => void
}) {
  const sliderId = useId()
  const numberId = useId()
  const [text, setText] = useState(String(fps))
  const frameEstimate = estimateFrameCount(durationSeconds, fps)
  const workload = workloadRelativeTo24Fps(fps)

  const commitText = () => {
    const parsed = Number(text)
    if (isValidFpsInteger(parsed)) {
      onChange(parsed)
      return
    }
    const clamped = clampFps(parsed)
    onChange(clamped)
    setText(String(clamped))
  }

  return (
    <div className={styles.root}>
      <label htmlFor={sliderId}>Output FPS (24–200)</label>
      <div className={styles.row}>
        <input
          id={sliderId}
          type="range"
          min={FPS_MIN}
          max={FPS_MAX}
          step={1}
          value={fps}
          onChange={(e) => {
            const next = clampFps(Number(e.target.value))
            onChange(next)
            setText(String(next))
          }}
          aria-valuemin={FPS_MIN}
          aria-valuemax={FPS_MAX}
          aria-valuenow={fps}
        />
        <input
          id={numberId}
          className={styles.number}
          type="number"
          min={FPS_MIN}
          max={FPS_MAX}
          step={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitText()
          }}
          aria-label="Exact output FPS"
        />
      </div>
      <div className={styles.presets} role="group" aria-label="FPS presets">
        {FPS_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={fps === preset ? styles.presetActive : styles.preset}
            onClick={() => {
              onChange(preset)
              setText(String(preset))
            }}
          >
            {preset}
          </button>
        ))}
      </div>
      <ul className={styles.meta}>
        <li>
          Frame count estimate:{' '}
          {frameEstimate === null ? 'Add shot durations to estimate' : `${frameEstimate} frames`}
        </li>
        <li>Workload vs 24 FPS baseline: ×{workload.toFixed(2)}</li>
        <li>
          Audio duration (authoritative):{' '}
          {audioDurationSeconds !== undefined ? `${audioDurationSeconds}s` : 'Not set'} — unchanged by FPS
        </li>
      </ul>
      <p className={styles.warn}>
        Higher FPS increases frame count and compute cost. It does not create new motion samples from a lower-FPS
        source. This control is planning-only until a rendering companion is connected.
      </p>
    </div>
  )
}