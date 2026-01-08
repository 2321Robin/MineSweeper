import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { GameBoard } from './components/GameBoard'
import { GameHeader, type DifficultyKey } from './components/GameHeader'
import { LeaderboardPanel } from './components/Leaderboard'
import { chordReveal, createGameState, revealCell, toggleMark } from './gameLogic'
import { loadLeaderboard, recordTime } from './leaderboard'
import type { Coords, GameConfig, GameState } from './types'

const DIFFICULTIES: Record<DifficultyKey, GameConfig> = {
  easy: { rows: 9, cols: 9, mines: 10, firstClickSafe: true },
  medium: { rows: 16, cols: 16, mines: 40, firstClickSafe: true },
  hard: { rows: 16, cols: 30, mines: 99, firstClickSafe: true },
}

function App() {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy')
  const [game, setGame] = useState<GameState>(() => createGameState(DIFFICULTIES.easy))
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard())
  const startedAtRef = useRef<number | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [focused, setFocused] = useState<Coords>({ row: 0, col: 0 })

  const minesLeft = useMemo(
    () => game.config.mines - game.flaggedCount,
    [game.config.mines, game.flaggedCount],
  )

  useEffect(() => {
    if (!isRunning || startedAtRef.current === null) return undefined

    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current!)
    }, 250)

    return () => window.clearInterval(id)
  }, [isRunning])

  const handleReveal = (row: number, col: number) => {
    setGame((prev) => {
      const next = revealCell(prev, { row, col })

      if (prev.status === 'idle' && next.status === 'in-progress' && startedAtRef.current === null) {
        startedAtRef.current = Date.now()
        setIsRunning(true)
      }

      if ((next.status === 'won' || next.status === 'lost') && startedAtRef.current !== null) {
        const finishedMs = Date.now() - startedAtRef.current
        setElapsedMs(finishedMs)
        startedAtRef.current = null
        setIsRunning(false)
        if (prev.status !== 'won' && next.status === 'won') {
          const winSeconds = Math.max(0, Math.floor(finishedMs / 1000))
          setLeaderboard(recordTime(difficulty, winSeconds))
        }
      }

      return next
    })
  }

  const handleMark = (row: number, col: number) => {
    setGame((prev) => toggleMark(prev, { row, col }))
  }

  const handleChord = (row: number, col: number) => {
    setGame((prev) => {
      const next = chordReveal(prev, { row, col })

      if (prev.status === 'idle' && next.status === 'in-progress' && startedAtRef.current === null) {
        startedAtRef.current = Date.now()
        setIsRunning(true)
      }

      if ((next.status === 'won' || next.status === 'lost') && startedAtRef.current !== null) {
        const finishedMs = Date.now() - startedAtRef.current
        setElapsedMs(finishedMs)
        startedAtRef.current = null
        setIsRunning(false)
        if (prev.status !== 'won' && next.status === 'won') {
          const winSeconds = Math.max(0, Math.floor(finishedMs / 1000))
          setLeaderboard(recordTime(difficulty, winSeconds))
        }
      }

      return next
    })
  }

  const handleReset = (key: DifficultyKey = difficulty) => {
    const config = DIFFICULTIES[key]
    setDifficulty(key)
    setGame(createGameState(config))
    startedAtRef.current = null
    setIsRunning(false)
    setElapsedMs(0)
    setFocused({ row: 0, col: 0 })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key } = event
    const rows = game.config.rows
    const cols = game.config.cols

    const moveFocus = (dRow: number, dCol: number) => {
      setFocused((prev) => {
        const next: Coords = {
          row: Math.min(Math.max(prev.row + dRow, 0), rows - 1),
          col: Math.min(Math.max(prev.col + dCol, 0), cols - 1),
        }
        return next
      })
    }

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
      event.preventDefault()
      if (key === 'ArrowUp') moveFocus(-1, 0)
      if (key === 'ArrowDown') moveFocus(1, 0)
      if (key === 'ArrowLeft') moveFocus(0, -1)
      if (key === 'ArrowRight') moveFocus(0, 1)
      return
    }

    if (key === ' ' || key === 'Enter') {
      event.preventDefault()
      const cell = game.grid[focused.row]?.[focused.col]
      if (!cell) return
      if (cell.isRevealed) {
        handleChord(focused.row, focused.col)
      } else {
        handleReveal(focused.row, focused.col)
      }
      return
    }

    if (key === 'f' || key === 'F') {
      event.preventDefault()
      handleMark(focused.row, focused.col)
    }
  }

  const elapsedSeconds = Math.floor(elapsedMs / 1000)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 px-6 py-10">
        <GameHeader
          status={game.status}
          minesLeft={minesLeft}
          elapsedSeconds={elapsedSeconds}
          difficulty={difficulty}
          onDifficultyChange={(key) => handleReset(key)}
          onReset={() => handleReset(difficulty)}
        />

        <div
          className="mx-auto flex max-w-full justify-center overflow-auto rounded-2xl border border-slate-200 bg-white/70 p-3 shadow-md outline-none backdrop-blur"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          aria-label="扫雷网格，使用箭头移动，空格/回车翻开，F 标旗"
        >
          <div className="inline-flex w-fit">
            <GameBoard
              grid={game.grid}
              status={game.status}
              onReveal={handleReveal}
              onToggleMark={handleMark}
              onChord={handleChord}
              focused={focused}
              onFocusChange={setFocused}
            />
          </div>
        </div>

        <LeaderboardPanel leaderboard={leaderboard} />

        {(game.status === 'won' || game.status === 'lost') && (
          <div
            className={`banner-pop flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold shadow-sm ${
              game.status === 'won'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <span>{game.status === 'won' ? '胜利！所有非雷格已翻开。' : '踩雷了，点击重置再来一次。'}</span>
            <button
              type="button"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-slate-400"
              onClick={() => handleReset(difficulty)}
            >
              再玩一局
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

export default App
