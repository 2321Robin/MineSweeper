import { memo, useRef, type ReactNode } from 'react'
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
  isFocused: boolean
  onReveal: () => void
  onToggleMark: () => void
  onChord: () => void
  onFocusCell: () => void
  revealDelayMs?: number
  lossCascade?: boolean
  forceContentReveal?: boolean
}

function CellComponent({ cell, status, isFocused, onReveal, onToggleMark, onChord, onFocusCell, revealDelayMs, lossCascade, forceContentReveal }: CellProps) {
  const isDisabled = status === 'lost' || status === 'won'
  const shouldRevealContent = cell.isRevealed || forceContentReveal
  const showContent = shouldRevealContent || cell.mark !== 'none'
  const content = showContent ? renderContent(cell, shouldRevealContent) : null
  const longPressTimer = useRef<number | null>(null)
  const longPressTriggered = useRef(false)

  const baseClasses = [
    'h-10 w-10 select-none text-sm font-semibold border border-slate-300 flex items-center justify-center transition-colors rounded-md',
    'focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500',
  ]

  const revealedClasses = ['cell-revealed', 'text-slate-900']
  const hiddenClasses = ['cell-hidden', 'text-slate-700']

  const colorClass = cell.isRevealed && cell.adjacentMines > 0 ? numberColor[cell.adjacentMines] : ''

  return (
    <button
      type="button"
      className={[
        ...baseClasses,
        ...(cell.isRevealed ? revealedClasses : hiddenClasses),
        lossCascade ? 'loss-bg-cascade' : '',
        colorClass,
        isDisabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer',
        isFocused ? 'ring-2 ring-blue-500 ring-offset-1' : '',
      ].join(' ')}
      style={
        lossCascade && revealDelayMs !== undefined
          ? {
              '--loss-delay': `${revealDelayMs}ms`,
              '--loss-duration': '520ms',
            } satisfies Record<string, string>
          : undefined
      }
      onClick={() => {
        if (longPressTriggered.current) return
        onReveal()
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        onToggleMark()
      }}
      onDoubleClick={(e) => {
        e.preventDefault()
        onChord()
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        onFocusCell()
        longPressTriggered.current = false
        if (longPressTimer.current) {
          window.clearTimeout(longPressTimer.current)
        }
        longPressTimer.current = window.setTimeout(() => {
          onToggleMark()
          longPressTriggered.current = true
        }, 320)
      }}
      onPointerUp={(e) => {
        if (e.button !== 0) return
        if (longPressTimer.current) window.clearTimeout(longPressTimer.current)
      }}
      onPointerLeave={() => {
        if (longPressTimer.current) window.clearTimeout(longPressTimer.current)
      }}
      onFocus={onFocusCell}
      disabled={isDisabled}
      aria-label={cell.isRevealed ? `cell revealed ${cell.adjacentMines} neighbors` : 'cell hidden'}
    >
      {content ? <span className={lossCascade ? 'loss-cascade-content' : ''}>{content}</span> : null}
    </button>
  )
}

export const Cell = memo(CellComponent)

function renderContent(cell: CellState, forceReveal = false): ReactNode {
  if (!cell.isRevealed && !forceReveal) {
    if (cell.mark === 'flag') return <span className="text-lg">🚩</span>
    if (cell.mark === 'question') return <span className="text-base text-slate-600">?</span>
    return null
  }

  if (cell.isMine) return <span className="text-lg">💣</span>
  if (cell.adjacentMines > 0) {
    return <span className={[numberColor[cell.adjacentMines], 'font-bold'].join(' ')}>{cell.adjacentMines}</span>
  }
  return null
}
