import { describe, expect, it } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

const getGridButtons = () => screen.getAllByRole('button', { name: /cell/i })

describe('App integration', () => {
  it('updates remaining mines when toggling flag', async () => {
    render(<App />)

    const minesText = () => screen.getByText(/剩余雷:/)
    expect(minesText().textContent).toContain('10')

    const firstCell = getGridButtons()[0]
    fireEvent.contextMenu(firstCell)

    await waitFor(() => {
      expect(minesText().textContent).toContain('9')
    })
  })

  it('starts timer on first reveal', async () => {
    render(<App />)
    const timer = () => screen.getByText(/计时:/)
    expect(timer().textContent).toContain('0s')

    const firstCell = getGridButtons()[0]
    await userEvent.click(firstCell)

    await waitFor(
      () => {
        expect(timer().textContent?.match(/计时:\s*(\d+)/)?.[1]).not.toBe('0')
      },
      { timeout: 1500 },
    )
  })
})
