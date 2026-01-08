import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Cell } from '../components/Cell'
import type { CellState } from '../types'

const baseCell: CellState = {
  row: 0,
  col: 0,
  isMine: false,
  adjacentMines: 0,
  isRevealed: false,
  mark: 'none',
}

describe('Cell component', () => {
  it('calls reveal on left click and toggle on right click', async () => {
    const onReveal = vi.fn()
    const onToggle = vi.fn()
    render(
      <Cell
        cell={baseCell}
        status="in-progress"
        isFocused={false}
        onReveal={onReveal}
        onToggleMark={onToggle}
        onChord={vi.fn()}
        onFocusCell={vi.fn()}
      />,
    )

    await userEvent.click(screen.getByRole('button'))
    expect(onReveal).toHaveBeenCalledTimes(1)

    fireEvent.contextMenu(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('shows icons for flag and mine/question states', () => {
    const { rerender } = render(
      <Cell
        cell={{ ...baseCell, mark: 'flag' }}
        status="in-progress"
        isFocused={false}
        onReveal={vi.fn()}
        onToggleMark={vi.fn()}
        onChord={vi.fn()}
        onFocusCell={vi.fn()}
      />,
    )
    expect(screen.getByText('🚩')).toBeInTheDocument()

    rerender(
      <Cell
        cell={{ ...baseCell, isRevealed: true, isMine: true }}
        status="in-progress"
        isFocused={false}
        onReveal={vi.fn()}
        onToggleMark={vi.fn()}
        onChord={vi.fn()}
        onFocusCell={vi.fn()}
      />,
    )
    expect(screen.getByText('💣')).toBeInTheDocument()
  })
})
