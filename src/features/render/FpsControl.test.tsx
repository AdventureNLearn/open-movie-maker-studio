import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FpsControl } from './FpsControl'

describe('FpsControl', () => {
  it('calls onChange for preset and shows frame estimate', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <FpsControl fps={24} durationSeconds={10} audioDurationSeconds={10} onChange={onChange} />,
    )
    expect(screen.getByText(/240 frames/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '200' }))
    expect(onChange).toHaveBeenCalledWith(200)
  })
})