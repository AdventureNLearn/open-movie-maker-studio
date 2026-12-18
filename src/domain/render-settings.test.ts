import { describe, expect, it } from 'vitest'
import {
  FPS_MAX,
  FPS_MIN,
  clampFps,
  estimateFrameCount,
  isValidFpsInteger,
  workloadRelativeTo24Fps,
  audioDurationUnchangedByFps,
} from './render-settings'

describe('render-settings', () => {
  it('accepts every integer FPS from 24 through 200', () => {
    for (let fps = FPS_MIN; fps <= FPS_MAX; fps += 1) {
      expect(isValidFpsInteger(fps)).toBe(true)
      expect(clampFps(fps)).toBe(fps)
    }
  })

  it('clamps invalid FPS values', () => {
    expect(clampFps(10)).toBe(24)
    expect(clampFps(250)).toBe(200)
    expect(clampFps(60.7)).toBe(61)
    expect(isValidFpsInteger(60.7)).toBe(false)
  })

  it('estimates frame count with ceil', () => {
    expect(estimateFrameCount(10, 24)).toBe(240)
    expect(estimateFrameCount(10, 200)).toBe(2000)
    expect(estimateFrameCount(1.01, 60)).toBe(61)
    expect(estimateFrameCount(undefined, 60)).toBeNull()
  })

  it('computes workload relative to 24 FPS', () => {
    expect(workloadRelativeTo24Fps(48)).toBe(2)
    expect(workloadRelativeTo24Fps(200)).toBeCloseTo(200 / 24)
  })

  it('does not quantize audio duration when FPS changes', () => {
    expect(audioDurationUnchangedByFps(12.345)).toBe(12.345)
    expect(audioDurationUnchangedByFps(undefined)).toBeUndefined()
  })
})