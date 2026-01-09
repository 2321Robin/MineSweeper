import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { GameBoard } from './components/GameBoard'
import { GameHeader, type DifficultyKey } from './components/GameHeader'
import { LeaderboardPanel } from './components/Leaderboard'
import { chordReveal, createGameState, revealCell, toggleMark } from './gameLogic'
import { loadLeaderboard, recordTime } from './leaderboard'
import type { Coords, GameConfig, GameState, ThemeKey } from './types'

const PRESET_CONFIGS: Record<Exclude<DifficultyKey, 'custom'>, GameConfig> = {
  easy: { rows: 9, cols: 9, mines: 10, firstClickSafe: true },
  medium: { rows: 16, cols: 16, mines: 40, firstClickSafe: true },
  hard: { rows: 16, cols: 30, mines: 99, firstClickSafe: true },
}

const CUSTOM_LIMITS = {
  rows: { min: 5, max: 24 },
  cols: { min: 5, max: 30 },
}

const DEFAULT_CUSTOM_CONFIG: GameConfig = { rows: 12, cols: 12, mines: 25, firstClickSafe: true }

function App() {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy')
  const [theme, setTheme] = useState<ThemeKey>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('minesweeper:theme') : null
    if (saved === 'light' || saved === 'dark' || saved === 'retro' || saved === 'accessible') return saved
    return 'light'
  })
  const [customConfig, setCustomConfig] = useState<GameConfig>(DEFAULT_CUSTOM_CONFIG)
  const [customInput, setCustomInput] = useState({
    rows: String(DEFAULT_CUSTOM_CONFIG.rows),
    cols: String(DEFAULT_CUSTOM_CONFIG.cols),
    mines: String(DEFAULT_CUSTOM_CONFIG.mines),
  })
  const [customError, setCustomError] = useState<string | null>(null)
  const [game, setGame] = useState<GameState>(() => createGameState(PRESET_CONFIGS.easy))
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

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('minesweeper:theme', theme)
    }
  }, [theme])

  const clampNumber = (value: number, min: number, max: number): number => {
    if (!Number.isFinite(value)) return min
    return Math.min(max, Math.max(min, Math.floor(value)))
  }

  const validateCustomConfig = (config: GameConfig): string | null => {
    if (config.rows < CUSTOM_LIMITS.rows.min || config.rows > CUSTOM_LIMITS.rows.max) {
      return `行数需在 ${CUSTOM_LIMITS.rows.min}-${CUSTOM_LIMITS.rows.max} 之间`
    }
    if (config.cols < CUSTOM_LIMITS.cols.min || config.cols > CUSTOM_LIMITS.cols.max) {
      return `列数需在 ${CUSTOM_LIMITS.cols.min}-${CUSTOM_LIMITS.cols.max} 之间`
    }

    const maxMines = config.rows * config.cols - 1
    if (config.mines < 1) return '至少 1 颗雷'
    if (config.mines > maxMines) return `最多 ${maxMines} 颗雷（至少留一格安全）`
    return null
  }

  const normalizeCustomConfig = (config: GameConfig): GameConfig => {
    const rows = clampNumber(config.rows, CUSTOM_LIMITS.rows.min, CUSTOM_LIMITS.rows.max)
    const cols = clampNumber(config.cols, CUSTOM_LIMITS.cols.min, CUSTOM_LIMITS.cols.max)
    const maxMines = Math.max(1, rows * cols - 1)
    const mines = clampNumber(config.mines, 1, maxMines)

    return { rows, cols, mines, firstClickSafe: true }
  }

  const handleCustomConfigChange = (key: 'rows' | 'cols' | 'mines', rawValue: string) => {
    setCustomInput((prev) => ({ ...prev, [key]: rawValue }))

    if (rawValue.trim() === '') {
      setCustomError('请输入完整的行/列/雷数')
      return
    }

    const parsed = Number(rawValue)
    if (!Number.isFinite(parsed)) {
      setCustomError('请输入数字')
      return
    }

    const nextConfig = { ...customConfig, [key]: parsed }
    const normalized = normalizeCustomConfig(nextConfig)
    setCustomConfig(normalized)
    setCustomError(validateCustomConfig(normalized))
  }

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
        if (prev.status !== 'won' && next.status === 'won' && difficulty !== 'custom') {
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
        if (prev.status !== 'won' && next.status === 'won' && difficulty !== 'custom') {
          const winSeconds = Math.max(0, Math.floor(finishedMs / 1000))
          setLeaderboard(recordTime(difficulty, winSeconds))
        }
      }

      return next
    })
  }

  const handleReset = (key: DifficultyKey = difficulty) => {
    const nextDifficulty = key
    let nextConfig: GameConfig | null = null

    if (nextDifficulty === 'custom') {
      if (
        customInput.rows.trim() === '' ||
        customInput.cols.trim() === '' ||
        customInput.mines.trim() === ''
      ) {
        setCustomError('请输入完整的行/列/雷数')
        setDifficulty('custom')
        return
      }

      const parsedConfig: GameConfig = {
        rows: Number(customInput.rows),
        cols: Number(customInput.cols),
        mines: Number(customInput.mines),
        firstClickSafe: true,
      }

      const normalized = normalizeCustomConfig(parsedConfig)
      const validationMessage = validateCustomConfig(normalized)
      setCustomConfig(normalized)
      setCustomInput({
        rows: String(normalized.rows),
        cols: String(normalized.cols),
        mines: String(normalized.mines),
      })
      if (validationMessage) {
        setCustomError(validationMessage)
        setDifficulty('custom')
        return
      }
      setCustomError(null)
      nextConfig = normalized
    } else {
      nextConfig = PRESET_CONFIGS[nextDifficulty]
      setCustomError(null)
    }

    setDifficulty(nextDifficulty)
    setGame(createGameState(nextConfig))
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
    <main className="min-h-screen page-bg">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 px-6 py-10 text-theme-primary">
        <GameHeader
          status={game.status}
          minesLeft={minesLeft}
          elapsedSeconds={elapsedSeconds}
          difficulty={difficulty}
          customConfig={customConfig}
          customInput={customInput}
          customError={customError}
          customLimits={CUSTOM_LIMITS}
          onCustomConfigChange={handleCustomConfigChange}
          theme={theme}
          onThemeChange={setTheme}
          onDifficultyChange={(key) => handleReset(key)}
          onReset={() => handleReset(difficulty)}
        />

        <div
          className="panel mx-auto flex max-w-full justify-center overflow-auto rounded-2xl p-3 outline-none"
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
              theme={theme}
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
