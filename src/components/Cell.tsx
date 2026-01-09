import { memo, useRef, type ReactNode } from 'react'
import type { CellState, GameStatus, ThemeKey } from '../types'

const numberColor: Record<ThemeKey, Record<number, string>> = {
  light: {
    1: 'text-blue-600',
    2: 'text-green-600',
    3: 'text-red-600',
    4: 'text-indigo-700',
    5: 'text-amber-700',
    6: 'text-teal-700',
    7: 'text-slate-900',
    8: 'text-slate-800',
  },
  dark: {
    1: 'text-sky-300',
    2: 'text-emerald-300',
    3: 'text-rose-300',
    4: 'text-indigo-300',
    5: 'text-amber-300',
    6: 'text-teal-200',
    7: 'text-slate-100',
    8: 'text-slate-200',
  },
  retro: {
    1: 'text-emerald-700',
    2: 'text-lime-700',
    3: 'text-amber-700',
    4: 'text-emerald-900',
    5: 'text-orange-700',
    6: 'text-amber-900',
    7: 'text-stone-900',
    8: 'text-stone-800',
  },
  accessible: {
    1: 'text-blue-700',
    2: 'text-emerald-700',
    3: 'text-red-700',
    4: 'text-purple-700',
    5: 'text-orange-700',
    6: 'text-teal-800',
    7: 'text-black',
    8: 'text-gray-900',
  },
}

export type CellProps = {
  cell: CellState
  status: GameStatus
  isFocused: boolean
  onReveal: () => void
  onToggleMark: () => void
  onChord: () => void
  onFocusCell: () => void
  theme: ThemeKey
  revealDelayMs?: number
  lossCascade?: boolean
  forceContentReveal?: boolean
}

function CellComponent({
  cell,
  status,
  isFocused,
  onReveal,
  onToggleMark,
  onChord,
  onFocusCell,
  revealDelayMs,
  lossCascade,
  forceContentReveal,
  theme,
}: CellProps) {
  const isDisabled = status === 'lost' || status === 'won'
  const shouldRevealContent = cell.isRevealed || forceContentReveal
  const showContent = shouldRevealContent || cell.mark !== 'none'
  const content = showContent ? renderContent(cell, shouldRevealContent, theme) : null
  const longPressTimer = useRef<number | null>(null)
  const longPressTriggered = useRef(false)

  const baseClasses = [
    'cell-base h-10 w-10 select-none text-sm font-semibold flex items-center justify-center transition-colors rounded-md focusable',
  ]

  const revealedClasses = ['cell-revealed']
  const hiddenClasses = ['cell-hidden']

  const colorClass = cell.isRevealed && cell.adjacentMines > 0 ? numberColor[theme][cell.adjacentMines] : ''

  return (
    <button
      type="button"
      className={[
        ...baseClasses,
        ...(cell.isRevealed ? revealedClasses : hiddenClasses),
        lossCascade ? 'loss-bg-cascade' : '',
        colorClass,
        isDisabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer',
        isFocused ? 'cell-focused' : '',
      ].join(' ')}
      style={
        lossCascade && revealDelayMs !== undefined
          ? ({
              '--loss-delay': `${revealDelayMs}ms`,
              '--loss-duration': '520ms',
            } as Record<string, string>)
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

function renderContent(cell: CellState, forceReveal = false, theme: ThemeKey): ReactNode {
  if (!cell.isRevealed && !forceReveal) {
    if (cell.mark === 'flag') return <span className="text-lg">🚩</span>
    if (cell.mark === 'question') return <span className="text-base text-theme-secondary">?</span>
    return null
  }

  if (cell.isMine) return <span className="text-lg">💣</span>
  if (cell.adjacentMines > 0) {
    return <span className={[numberColor[theme][cell.adjacentMines], 'font-bold'].join(' ')}>{cell.adjacentMines}</span>
  }
  return null
}
