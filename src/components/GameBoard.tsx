import type { CellState, Coords, GameStatus, ThemeKey } from '../types'
import { Cell } from './Cell'

export type GameBoardProps = {
  grid: CellState[][]
  status: GameStatus
  onReveal: (row: number, col: number) => void
  onToggleMark: (row: number, col: number) => void
  onChord: (row: number, col: number) => void
  focused: Coords
  onFocusChange: (coords: Coords) => void
  theme: ThemeKey
}

export function GameBoard({
  grid,
  status,
  onReveal,
  onToggleMark,
  onChord,
  focused,
  onFocusChange,
  theme,
}: GameBoardProps) {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  const isLoss = status === 'lost'

  if (rows === 0 || cols === 0) {
    return <div className="text-sm text-slate-500">网格未初始化</div>
  }

  const delayStep = 200 // ms per diagonal step for loss cascade
  return (
    <div
      className="board-surface"
      style={{ gridTemplateColumns: `repeat(${cols}, 2.5rem)` }}
      onContextMenu={(e) => e.preventDefault()}
      onDoubleClick={(e) => e.preventDefault()}
      onSelectStart={(e) => e.preventDefault()}
    >
      {grid.map((row, rowIndex) =>
        row.map((cell) => (
          <Cell
            key={`${cell.row}-${cell.col}`}
            cell={cell}
            status={status}
            isFocused={focused.row === rowIndex && focused.col === cell.col}
            onReveal={() => onReveal(rowIndex, cell.col)}
            onToggleMark={() => onToggleMark(rowIndex, cell.col)}
            onChord={() => onChord(rowIndex, cell.col)}
            onFocusCell={() => onFocusChange({ row: rowIndex, col: cell.col })}
            revealDelayMs={isLoss && !cell.isRevealed ? (rowIndex + cell.col) * delayStep : undefined}
            lossCascade={isLoss && !cell.isRevealed}
            forceContentReveal={isLoss}
            theme={theme}
          />
        )),
      )}
    </div>
  )
}
