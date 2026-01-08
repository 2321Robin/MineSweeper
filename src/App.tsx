import { useEffect, useMemo, useRef, useState } from 'react'
import { GameBoard } from './components/GameBoard'
import { GameHeader, type DifficultyKey } from './components/GameHeader'
import { createGameState, revealCell, toggleMark } from './gameLogic'
import type { GameConfig, GameState } from './types'

const DIFFICULTIES: Record<DifficultyKey, GameConfig> = {
  easy: { rows: 9, cols: 9, mines: 10, firstClickSafe: true },
  medium: { rows: 16, cols: 16, mines: 40, firstClickSafe: true },
  hard: { rows: 16, cols: 30, mines: 99, firstClickSafe: true },
}

function App() {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy')
  const [game, setGame] = useState<GameState>(() => createGameState(DIFFICULTIES.easy))
  const startedAtRef = useRef<number | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)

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
        setElapsedMs(Date.now() - startedAtRef.current)
        startedAtRef.current = null
        setIsRunning(false)
      }

      return next
    })
  }

  const handleMark = (row: number, col: number) => {
    setGame((prev) => toggleMark(prev, { row, col }))
  }

  const handleReset = (key: DifficultyKey = difficulty) => {
    const config = DIFFICULTIES[key]
    setDifficulty(key)
    setGame(createGameState(config))
    startedAtRef.current = null
    setIsRunning(false)
    setElapsedMs(0)
  }

  const elapsedSeconds = Math.floor(elapsedMs / 1000)

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <GameHeader
          status={game.status}
          minesLeft={minesLeft}
          elapsedSeconds={elapsedSeconds}
          difficulty={difficulty}
          onDifficultyChange={(key) => handleReset(key)}
          onReset={() => handleReset(difficulty)}
        />

        <GameBoard
          grid={game.grid}
          status={game.status}
          onReveal={handleReveal}
          onToggleMark={handleMark}
        />
      </div>
    </main>
  )
}

export default App
