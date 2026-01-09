import type { GameConfig, GameStatus } from '../types'

const STATUS_COPY: Record<GameStatus, string> = {
  idle: '待开始',
  'in-progress': '进行中',
  won: '胜利',
  lost: '失败',
}

export type DifficultyKey = 'easy' | 'medium' | 'hard' | 'custom'

type CustomLimits = {
  rows: { min: number; max: number }
  cols: { min: number; max: number }
}

export type GameHeaderProps = {
  status: GameStatus
  minesLeft: number
  elapsedSeconds: number
  difficulty: DifficultyKey
  customConfig: Pick<GameConfig, 'rows' | 'cols' | 'mines'>
  customInput: { rows: string; cols: string; mines: string }
  customError: string | null
  customLimits: CustomLimits
  onCustomConfigChange: (key: 'rows' | 'cols' | 'mines', value: string) => void
  onDifficultyChange: (key: DifficultyKey) => void
  onReset: () => void
}

export function GameHeader({
  status,
  minesLeft,
  elapsedSeconds,
  difficulty,
  customConfig,
  customInput,
  customError,
  customLimits,
  onCustomConfigChange,
  onDifficultyChange,
  onReset,
}: GameHeaderProps) {
  const maxMines = Math.max(0, customConfig.rows * customConfig.cols - 1)

  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            <option value="custom">自定义</option>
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
      </div>

      {difficulty === 'custom' && (
        <div className="grid gap-2 rounded-xl border border-slate-200 bg-white/80 p-3 shadow-sm backdrop-blur">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>自定义网格</span>
            <span className="text-[11px] text-slate-500">
              行上限 {customLimits.rows.max} / 列上限 {customLimits.cols.max}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
              行数
              <input
                type="number"
                min={customLimits.rows.min}
                max={customLimits.rows.max}
                value={customInput.rows}
                onChange={(e) => onCustomConfigChange('rows', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-medium text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none"
              />
              <span className="text-[11px] font-normal text-slate-500">
                允许范围 {customLimits.rows.min}-{customLimits.rows.max}
              </span>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
              列数
              <input
                type="number"
                min={customLimits.cols.min}
                max={customLimits.cols.max}
                value={customInput.cols}
                onChange={(e) => onCustomConfigChange('cols', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-medium text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none"
              />
              <span className="text-[11px] font-normal text-slate-500">
                允许范围 {customLimits.cols.min}-{customLimits.cols.max}
              </span>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
              雷数
              <input
                type="number"
                min={1}
                max={Math.max(1, maxMines)}
                value={customInput.mines}
                onChange={(e) => onCustomConfigChange('mines', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-medium text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none"
              />
              <span className="text-[11px] font-normal text-slate-500">
                至少 1 颗，最多 {Math.max(1, maxMines)} 颗
              </span>
            </label>
          </div>
          <p className={`text-xs ${customError ? 'text-rose-600' : 'text-slate-600'}`}>
            {customError ?? '点击重置以应用自定义配置，首击仍为安全格。'}
          </p>
        </div>
      )}
    </header>
  )
}
