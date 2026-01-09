import type { DifficultyKey } from './GameHeader'
import type { Leaderboard } from '../leaderboard'

const LABEL: Record<DifficultyKey, string> = {
  easy: '初级',
  medium: '中级',
  hard: '高级',
  custom: '自定义',
}

function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}m ${s}s`
}

export function LeaderboardPanel({ leaderboard }: { leaderboard: Leaderboard }) {
  return (
    <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur sm:grid-cols-3">
      {(['easy', 'medium', 'hard'] as DifficultyKey[]).map((key) => {
        const entries = leaderboard[key] ?? []
        return (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
              <span>{LABEL[key]}最快纪录</span>
              <span className="text-xs text-slate-500">前 5 名</span>
            </div>
            {entries.length === 0 ? (
              <p className="text-xs text-slate-500">暂无记录</p>
            ) : (
              <ol className="space-y-1 text-sm text-slate-800">
                {entries.map((entry, idx) => (
                  <li key={`${entry.recordedAt}-${idx}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1">
                    <span className="text-xs text-slate-500">#{idx + 1}</span>
                    <span className="font-semibold">{formatTime(entry.time)}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )
      })}
    </section>
  )
}
