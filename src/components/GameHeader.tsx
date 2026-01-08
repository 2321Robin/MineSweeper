import type { GameStatus } from '../types'

const STATUS_COPY: Record<GameStatus, string> = {
  idle: '待开始',
  'in-progress': '进行中',
  won: '胜利',
  lost: '失败',
}

export type DifficultyKey = 'easy' | 'medium' | 'hard'

export type GameHeaderProps = {
  status: GameStatus
  minesLeft: number
  elapsedSeconds: number
  difficulty: DifficultyKey
  onDifficultyChange: (key: DifficultyKey) => void
  onReset: () => void
}

export function GameHeader({
  status,
  minesLeft,
  elapsedSeconds,
  difficulty,
  onDifficultyChange,
  onReset,
}: GameHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">阶段 4 · 视觉 / 动效</p>
        <h1 className="text-2xl font-bold text-slate-900">扫雷视觉与动效精修</h1>
        <p className="text-sm text-slate-600">
          渐变面板、旗雷图标、翻开动效与状态提示，让棋盘更清晰易读。
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm hover:border-slate-400 focus:border-blue-500 focus:outline-none"
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value as DifficultyKey)}
        >
          <option value="easy">初级 9x9 / 10 雷</option>
          <option value="medium">中级 16x16 / 40 雷</option>
          <option value="hard">高级 16x30 / 99 雷</option>
        </select>
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          重置
        </button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur">
        <span className="flex items-center gap-1">状态: {STATUS_COPY[status]}</span>
        <span className="flex items-center gap-1">剩余雷: {minesLeft}</span>
        <span className="flex items-center gap-1">计时: {elapsedSeconds}s</span>
      </div>
    </header>
  )
}
