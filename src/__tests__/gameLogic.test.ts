import { describe, expect, it } from 'vitest'

import {
  countMines,
  createEmptyGrid,
  createGameState,
  recountAdjacentMines,
  revealCell,
  toggleMark,
  chordReveal,
} from '../gameLogic'
import type { GameState } from '../types'

const fixedRng = () => 0

describe('gameLogic', () => {
  it('plants mines while keeping first click safe', () => {
    const state = createGameState({ rows: 3, cols: 3, mines: 2, firstClickSafe: true })
    const next = revealCell(state, { row: 0, col: 0 }, fixedRng)

    expect(next.grid[0][0].isMine).toBe(false)
    expect(countMines(next.grid)).toBe(2)
    expect(next.status).toBe('in-progress')
  })

  it('calculates adjacent mine counts', () => {
    const grid = createEmptyGrid(3, 3)
    grid[0][1].isMine = true
    grid[2][2].isMine = true

    const counted = recountAdjacentMines(grid)
    expect(counted[0][0].adjacentMines).toBe(1)
    expect(counted[1][1].adjacentMines).toBe(2)
    expect(counted[2][1].adjacentMines).toBe(1)
  })

  it('flood reveals empty areas and detects win', () => {
    const grid = createEmptyGrid(3, 3)
    grid[2][2].isMine = true
    const counted = recountAdjacentMines(grid)

    const state: GameState = {
      grid: counted,
      config: { rows: 3, cols: 3, mines: 1, firstClickSafe: false },
      status: 'in-progress',
      minesLaid: true,
      revealedCount: 0,
      flaggedCount: 0,
    }

    const result = revealCell(state, { row: 0, col: 0 })

    expect(result.status).toBe('won')
    expect(result.revealedCount).toBe(8)
    expect(result.grid[2][2].isRevealed).toBe(false)
  })

  it('marks loss when revealing a mine', () => {
    const grid = createEmptyGrid(2, 2)
    grid[0][0].isMine = true
    const counted = recountAdjacentMines(grid)

    const state: GameState = {
      grid: counted,
      config: { rows: 2, cols: 2, mines: 1, firstClickSafe: false },
      status: 'in-progress',
      minesLaid: true,
      revealedCount: 0,
      flaggedCount: 0,
    }

    const result = revealCell(state, { row: 0, col: 0 })

    expect(result.status).toBe('lost')
    expect(result.grid[0][0].isRevealed).toBe(true)
    expect(result.revealedCount).toBe(1)
  })

  it('cycles mark state and tracks flags', () => {
    const state = createGameState({ rows: 2, cols: 2, mines: 1 })

    const flagged = toggleMark(state, { row: 0, col: 0 })
    expect(flagged.grid[0][0].mark).toBe('flag')
    expect(flagged.flaggedCount).toBe(1)

    const questioned = toggleMark(flagged, { row: 0, col: 0 })
    expect(questioned.grid[0][0].mark).toBe('question')
    expect(questioned.flaggedCount).toBe(0)

    const cleared = toggleMark(questioned, { row: 0, col: 0 })
    expect(cleared.grid[0][0].mark).toBe('none')
    expect(cleared.flaggedCount).toBe(0)
  })

  it('performs chord reveal when flags match adjacency', () => {
    const base = createEmptyGrid(3, 3)
    base[0][0].isMine = true
    base[2][2].isMine = true
    const counted = recountAdjacentMines(base)

    let state: GameState = {
      grid: counted,
      config: { rows: 3, cols: 3, mines: 2, firstClickSafe: false },
      status: 'in-progress',
      minesLaid: true,
      revealedCount: 0,
      flaggedCount: 0,
    }

    // reveal center then flag two mines
    state = revealCell(state, { row: 1, col: 1 })
    state = toggleMark(state, { row: 0, col: 0 })
    state = toggleMark(state, { row: 2, col: 2 })

    const afterChord = chordReveal(state, { row: 1, col: 1 })

    expect(afterChord.grid.flat().filter((c) => c.isRevealed).length).toBe(7)
    expect(afterChord.status).toBe('won')
  })
})
