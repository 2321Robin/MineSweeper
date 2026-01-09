import type { DifficultyKey } from './components/GameHeader'

type LeaderboardEntry = {
  time: number // seconds
  recordedAt: string
}

export type Leaderboard = Record<DifficultyKey, LeaderboardEntry[]>

const STORAGE_KEY = 'minesweeper:leaderboard'

const emptyBoard: Leaderboard = {
  easy: [],
  medium: [],
  hard: [],
  custom: [],
}

function readStorage(): Leaderboard {
  if (typeof localStorage === 'undefined') return { ...emptyBoard }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...emptyBoard }
    const parsed = JSON.parse(raw) as Partial<Leaderboard>
    return {
      easy: parsed.easy ?? [],
      medium: parsed.medium ?? [],
      hard: parsed.hard ?? [],
      custom: parsed.custom ?? [],
    }
  } catch {
    return { ...emptyBoard }
  }
}

function writeStorage(data: Leaderboard): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function loadLeaderboard(): Leaderboard {
  return readStorage()
}

export function recordTime(difficulty: DifficultyKey, time: number): Leaderboard {
  const current = readStorage()
  if (difficulty === 'custom') return current
  const now = new Date().toISOString()
  const nextEntries = [...(current[difficulty] ?? []), { time, recordedAt: now }]
    .sort((a, b) => a.time - b.time)
    .slice(0, 5)

  const next: Leaderboard = {
    easy: difficulty === 'easy' ? nextEntries : current.easy ?? [],
    medium: difficulty === 'medium' ? nextEntries : current.medium ?? [],
    hard: difficulty === 'hard' ? nextEntries : current.hard ?? [],
    custom: current.custom ?? [],
  }

  writeStorage(next)
  return next
}
