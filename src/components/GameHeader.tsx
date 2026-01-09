import type { GameConfig, GameStatus, ThemeKey } from '../types'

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
  theme: ThemeKey
  onThemeChange: (theme: ThemeKey) => void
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
  theme,
  onThemeChange,
  onDifficultyChange,
  onReset,
}: GameHeaderProps) {
  const maxMines = Math.max(0, customConfig.rows * customConfig.cols - 1)

  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-theme-muted">阶段 4 · 视觉 / 动效</p>
          <h1 className="text-2xl font-bold text-theme-primary">扫雷视觉与动效精修</h1>
          <p className="text-sm text-theme-secondary">
            渐变面板、旗雷图标、翻开动效与状态提示，让棋盘更清晰易读。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="input-select"
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value as DifficultyKey)}
          >
            <option value="easy">初级 9x9 / 10 雷</option>
            <option value="medium">中级 16x16 / 40 雷</option>
            <option value="hard">高级 16x30 / 99 雷</option>
            <option value="custom">自定义</option>
          </select>
          <select className="input-select" value={theme} onChange={(e) => onThemeChange(e.target.value as ThemeKey)}>
            <option value="light">亮色</option>
            <option value="dark">暗色</option>
            <option value="retro">复古</option>
            <option value="accessible">色弱友好</option>
          </select>
          <button type="button" onClick={onReset} className="btn-primary">
            重置
          </button>
        </div>

        <div className="panel flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold">
          <span className="flex items-center gap-1">状态: {STATUS_COPY[status]}</span>
          <span className="flex items-center gap-1">剩余雷: {minesLeft}</span>
          <span className="flex items-center gap-1">计时: {elapsedSeconds}s</span>
        </div>
      </div>

      {difficulty === 'custom' && (
        <div className="panel grid gap-2 rounded-xl p-3">
          <div className="flex items-center justify-between text-xs font-semibold text-theme-primary">
            <span>自定义网格</span>
            <span className="text-[11px] text-theme-secondary">
              行上限 {customLimits.rows.max} / 列上限 {customLimits.cols.max}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-theme-primary">
              行数
              <input
                type="number"
                min={customLimits.rows.min}
                max={customLimits.rows.max}
                value={customInput.rows}
                onChange={(e) => onCustomConfigChange('rows', e.target.value)}
                className="input-field"
              />
              <span className="text-[11px] font-normal text-theme-secondary">
                允许范围 {customLimits.rows.min}-{customLimits.rows.max}
              </span>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-theme-primary">
              列数
              <input
                type="number"
                min={customLimits.cols.min}
                max={customLimits.cols.max}
                value={customInput.cols}
                onChange={(e) => onCustomConfigChange('cols', e.target.value)}
                className="input-field"
              />
              <span className="text-[11px] font-normal text-theme-secondary">
                允许范围 {customLimits.cols.min}-{customLimits.cols.max}
              </span>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-theme-primary">
              雷数
              <input
                type="number"
                min={1}
                max={Math.max(1, maxMines)}
                value={customInput.mines}
                onChange={(e) => onCustomConfigChange('mines', e.target.value)}
                className="input-field"
              />
              <span className="text-[11px] font-normal text-theme-secondary">
                至少 1 颗，最多 {Math.max(1, maxMines)} 颗
              </span>
            </label>
          </div>
          <p className={`text-xs ${customError ? 'text-rose-500' : 'text-theme-secondary'}`}>
            {customError ?? '点击重置以应用自定义配置，首击仍为安全格。'}
          </p>
        </div>
      )}
    </header>
  )
}
