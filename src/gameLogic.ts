import type { CellState, Coords, GameConfig, GameState, Mark } from './types'

type RNG = () => number

const MARK_SEQUENCE: Mark[] = ['none', 'flag', 'question']

export function createEmptyGrid(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col): CellState => ({
      row,
      col,
      isMine: false,
      adjacentMines: 0,
      isRevealed: false,
      mark: 'none',
    })),
  )
}

export function createGameState(config: GameConfig): GameState {
  const normalized = normalizeConfig(config)
  validateConfig(normalized)

  return {
    grid: createEmptyGrid(normalized.rows, normalized.cols),
    config: normalized,
    status: 'idle',
    minesLaid: false,
    revealedCount: 0,
    flaggedCount: 0,
  }
}

export function recountAdjacentMines(grid: CellState[][]): CellState[][] {
  const nextGrid = cloneGrid(grid)

  for (const row of nextGrid) {
    for (const cell of row) {
      if (cell.isMine) {
        cell.adjacentMines = 0
        continue
      }
      const neighbors = getNeighbors(cell, nextGrid.length, row.length)
      cell.adjacentMines = neighbors.reduce(
        (count, { row: nRow, col: nCol }) => count + (nextGrid[nRow][nCol].isMine ? 1 : 0),
        0,
      )
    }
  }

  return nextGrid
}

export function revealCell(
  state: GameState,
  coord: Coords,
  rng: RNG = Math.random,
): GameState {
  if (!inBounds(coord, state.config)) return state
  if (state.status === 'lost' || state.status === 'won') return state

  let working: GameState = { ...state, grid: cloneGrid(state.grid) }

  if (!working.minesLaid) {
    const avoid = working.config.firstClickSafe ? [coord] : []
    const planted = layMines(working.grid, working.config.mines, avoid, rng)
    working = {
      ...working,
      grid: recountAdjacentMines(planted),
      minesLaid: true,
      status: 'in-progress',
    }
  }

  const cell = working.grid[coord.row][coord.col]
  if (cell.isRevealed || cell.mark === 'flag') return working

  if (cell.isMine) {
    cell.isRevealed = true
    return {
      ...working,
      grid: working.grid,
      status: 'lost',
      revealedCount: working.revealedCount + 1,
    }
  }

  const { grid, revealedDelta } = floodReveal(working.grid, coord)
  const revealedCount = working.revealedCount + revealedDelta
  const hasWon = revealedCount >= totalSafeCells(working.config)

  return {
    ...working,
    grid,
    revealedCount,
    status: hasWon ? 'won' : 'in-progress',
  }
}

export function chordReveal(state: GameState, coord: Coords, rng: RNG = Math.random): GameState {
  if (!inBounds(coord, state.config)) return state
  if (state.status === 'lost' || state.status === 'won') return state
  if (!state.minesLaid) return state

  const cell = state.grid[coord.row][coord.col]
  if (!cell.isRevealed || cell.isMine) return state

  const neighbors = getNeighbors(coord, state.config.rows, state.config.cols)
  const flaggedCount = neighbors.reduce((count, { row, col }) => {
    return count + (state.grid[row][col].mark === 'flag' ? 1 : 0)
  }, 0)

  if (flaggedCount !== cell.adjacentMines) return state

  let next = state
  for (const neighbor of neighbors) {
    if (next.status === 'lost' || next.status === 'won') break
    const target = next.grid[neighbor.row][neighbor.col]
    if (target.isRevealed || target.mark === 'flag') continue
    next = revealCell(next, neighbor, rng)
  }

  return next
}

export function toggleMark(state: GameState, coord: Coords): GameState {
  if (!inBounds(coord, state.config)) return state

  const currentCell = state.grid[coord.row][coord.col]
  if (currentCell.isRevealed) return state

  const nextGrid = cloneGrid(state.grid)
  const cell = nextGrid[coord.row][coord.col]
  const currentIndex = MARK_SEQUENCE.indexOf(cell.mark)
  const nextMark = MARK_SEQUENCE[(currentIndex + 1) % MARK_SEQUENCE.length]

  let flaggedCount = state.flaggedCount
  if (cell.mark === 'flag') flaggedCount -= 1
  if (nextMark === 'flag') flaggedCount += 1

  cell.mark = nextMark

  return {
    ...state,
    grid: nextGrid,
    flaggedCount,
  }
}

export function countMines(grid: CellState[][]): number {
  return grid.flat().filter((cell) => cell.isMine).length
}

function layMines(
  grid: CellState[][],
  mineCount: number,
  avoid: Coords[],
  rng: RNG,
): CellState[][] {
  const nextGrid = cloneGrid(grid)
  const avoidKeys = new Set(avoid.map(({ row, col }) => `${row},${col}`))
  const candidates: Coords[] = []

  for (let row = 0; row < nextGrid.length; row += 1) {
    for (let col = 0; col < nextGrid[row].length; col += 1) {
      if (!avoidKeys.has(`${row},${col}`)) {
        candidates.push({ row, col })
      }
    }
  }

  if (mineCount > candidates.length) {
    throw new Error('Mine count exceeds available cells')
  }

  const shuffled = shuffle(candidates, rng)
  const selected = shuffled.slice(0, mineCount)

  for (const { row, col } of selected) {
    nextGrid[row][col].isMine = true
  }

  return nextGrid
}

function floodReveal(grid: CellState[][], start: Coords): {
  grid: CellState[][]
  revealedDelta: number
} {
  const queue: Coords[] = [start]
  let revealedDelta = 0

  while (queue.length > 0) {
    const current = queue.shift()!
    const cell = grid[current.row][current.col]

    if (cell.isRevealed || cell.mark === 'flag') continue

    cell.isRevealed = true
    revealedDelta += 1

    if (cell.adjacentMines !== 0) continue

    const neighbors = getNeighbors(current, grid.length, grid[0].length)
    for (const neighbor of neighbors) {
      const neighborCell = grid[neighbor.row][neighbor.col]
      if (!neighborCell.isRevealed && !neighborCell.isMine && neighborCell.mark !== 'flag') {
        queue.push(neighbor)
      }
    }
  }

  return { grid, revealedDelta }
}

function shuffle<T>(items: T[], rng: RNG): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function getNeighbors(cell: Coords, rowCount: number, colCount: number): Coords[] {
  const neighbors: Coords[] = []

  for (let dRow = -1; dRow <= 1; dRow += 1) {
    for (let dCol = -1; dCol <= 1; dCol += 1) {
      if (dRow === 0 && dCol === 0) continue
      const row = cell.row + dRow
      const col = cell.col + dCol
      if (row >= 0 && row < rowCount && col >= 0 && col < colCount) {
        neighbors.push({ row, col })
      }
    }
  }

  return neighbors
}

function totalSafeCells(config: Required<GameConfig>): number {
  return config.rows * config.cols - config.mines
}

function inBounds(coord: Coords, config: Required<GameConfig>): boolean {
  const { row, col } = coord
  return row >= 0 && row < config.rows && col >= 0 && col < config.cols
}

function cloneGrid(grid: CellState[][]): CellState[][] {
  return grid.map((row) => row.map((cell) => ({ ...cell })))
}

function normalizeConfig(config: GameConfig): Required<GameConfig> {
  return {
    ...config,
    firstClickSafe: config.firstClickSafe ?? true,
  }
}

function validateConfig(config: Required<GameConfig>): void {
  const totalCells = config.rows * config.cols
  if (config.mines <= 0) throw new Error('Mine count must be positive')
  if (config.rows <= 0 || config.cols <= 0) throw new Error('Grid dimensions must be positive')
  if (config.mines >= totalCells) throw new Error('Too many mines for the given grid size')
}
