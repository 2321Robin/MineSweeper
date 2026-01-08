# React 扫雷开发路线图

以下为分阶段可执行方案，便于逐步落地。可按阶段提交与验收。

## 阶段 0：环境准备（已完成）
- 选型：React + Vite + TypeScript + TailwindCSS 3.x（入口样式见 `src/index.css`）。
- 初始化：Vite 工程与依赖已安装，可直接运行 `npm run dev`、`npm run build`、`npm run preview`。
- 基础结构：`src/` 已就绪，可在 `components/` 等目录下拓展组件。
- 样式方案：Tailwind 已配置（`tailwind.config.js` + `postcss.config.js`），可直接使用原子类。
- 代码规范：ESLint（flat config）+ Prettier，Husky pre-commit 钩子执行 `npm run lint`。
- 常用脚本：`npm run lint` 校验，`npm run format` 格式化，`npm run dev` 本地开发。

## 阶段 1：核心数据模型与逻辑（已完成）
- 类型定义：`src/types.ts` 定义 `CellState`、`GameState`、`GameConfig`、标记状态等基础结构。
- 核心逻辑：`src/gameLogic.ts` 提供空网格构建、首击安全布雷、邻雷计数、翻格（含零格 BFS 展开）、标记循环、胜负判定。
- 单元测试：`src/__tests__/gameLogic.test.ts` 使用 Vitest 覆盖布雷安全性、邻雷计数、连锁展开、踩雷失败、标记计数。命令：`npm test`。
- 配置补充：`package.json` 增加 `test` 脚本，`vite.config.ts` 配置 Vitest。

## 阶段 2：基础 UI 与交互（已完成）
- 组件：`App` 统筹状态与难度选择，`components/GameHeader.tsx` 展示状态/计时/剩余雷，`components/GameBoard.tsx` 网格渲染，`components/Cell.tsx` 处理单格左键翻开与右键标记循环。
- 交互：左键翻开，右键循环标记（旗 → 问号 → 空），首击安全布雷，失败/胜利会锁定交互。
- 计时与信息：首击后计时，结束停止；显示剩余雷数=总雷-旗数；难度下拉与重置按钮。
- 布局与样式：Tailwind CSS Grid 自适应列数，移动端可滚动，按钮均有焦点态。
- 运行：`npm run dev` 启动，`npm run lint` / `npm test` 校验。

## 阶段 3：高级交互与可访问性（已完成）
- 快速展开（Chord）：`chordReveal` 实现数字格周围旗数匹配时的自动展开，支持双击或对已翻开的格子按空格/回车。
- 键盘支持：网格容器可聚焦，方向键移动焦点，空格/回车翻开（已翻开则快速展开），`F` 标旗。
- 触屏优化：长按触发标记，短按翻开；右键菜单仍被阻止。
- 状态反馈：胜利/失败提示条及重开按钮。

## 阶段 4：视觉与动效打磨（已完成）
- 颜色与图标：数字 1-8 彩色区分；旗/雷/问号使用图标；网格、按钮统一圆角与阴影。
- 动画：格子翻开缩放淡入，胜负提示使用弹出动画；面板与棋盘使用渐变+毛玻璃质感。
- 响应式：网格容器保持自适应列宽，移动端可滚动；焦点高亮与触控区域保持充足。

## 阶段 5：测试与质量（已完成）
- 单元测试：逻辑函数覆盖布雷、展开、胜负（Vitest）。
- 组件测试：`Cell` 左/右键、图标显示，`App` 标记后剩余雷数、首次翻开启动计时（@testing-library/react + jsdom）。
- 无障碍：网格可聚焦、按钮 aria-label 保留，焦点高亮；视觉对比保持在浅色背景下清晰。
- 性能：`Cell` 使用 `React.memo` 降低重渲染风险。

## 阶段 6：部署与文档
- 构建：`npm run build`，确认 Vite 生产包正常。
- 部署：Vercel/Netlify/GitHub Pages 任选；配置基础路径（如 GH Pages 需 `base`）。
- 文档：在 README 补充运行/测试/部署命令、难度配置说明、已知限制。

## 可选增强
- 自定义模式：用户输入行/列/雷数并做上限校验。
- 排行/统计：本地存储最快记录，展示胜率。
- 主题切换：亮/暗或复古扫雷主题。
- 国际化：i18n 切换中英文本。
