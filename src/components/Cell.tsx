import type { CellState, GameStatus } from '../types'

const numberColor: Record<number, string> = {
  1: 'text-blue-600',
  2: 'text-green-600',
  3: 'text-red-600',
  4: 'text-indigo-700',
  5: 'text-amber-700',
  6: 'text-teal-700',
  7: 'text-slate-900',
  8: 'text-slate-800',
}

export type CellProps = {
  cell: CellState
  status: GameStatus
  onReveal: () => void
  onToggleMark: () => void
}

export function Cell({ cell, status, onReveal, onToggleMark }: CellProps) {
  const isDisabled = status === 'lost' || status === 'won'
  const content = getContent(cell)

  const baseClasses = [
    'h-10 w-10 select-none text-sm font-semibold border border-slate-300 flex items-center justify-center transition-colors',
    'focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500',
  ]

  const revealedClasses = ['bg-slate-50', 'text-slate-900']
  const hiddenClasses = ['bg-slate-200 hover:bg-slate-300 active:bg-slate-400', 'text-slate-700']

  const colorClass = cell.isRevealed && cell.adjacentMines > 0 ? numberColor[cell.adjacentMines] : ''

  return (
    <button
      type="button"
      className={[
        ...baseClasses,
        ...(cell.isRevealed ? revealedClasses : hiddenClasses),
        colorClass,
        isDisabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer',
      ].join(' ')}
      onClick={onReveal}
      onContextMenu={(e) => {
        e.preventDefault()
        onToggleMark()
      }}
      disabled={isDisabled}
      aria-label={cell.isRevealed ? `cell revealed ${cell.adjacentMines} neighbors` : 'cell hidden'}
    >
      {content}
    </button>
  )
}

function getContent(cell: CellState): string | number {
  if (!cell.isRevealed) {
    if (cell.mark === 'flag') return 'F'
    if (cell.mark === 'question') return '?'
    return ''
  }

  if (cell.isMine) return '*'
  if (cell.adjacentMines > 0) return cell.adjacentMines
  return ''
}
