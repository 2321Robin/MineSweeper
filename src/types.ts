export type Mark = 'none' | 'flag' | 'question'

export type CellState = {
  row: number
  col: number
  isMine: boolean
  adjacentMines: number
  isRevealed: boolean
  mark: Mark
}

export type GameStatus = 'idle' | 'in-progress' | 'won' | 'lost'

export type GameConfig = {
  rows: number
  cols: number
  mines: number
  firstClickSafe?: boolean
}

export type GameState = {
  grid: CellState[][]
  config: Required<GameConfig>
  status: GameStatus
  minesLaid: boolean
  revealedCount: number
  flaggedCount: number
}

export type Coords = {
  row: number
  col: number
}

export type ThemeKey = 'light' | 'dark' | 'retro' | 'accessible'
