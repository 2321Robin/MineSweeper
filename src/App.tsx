function App() {
  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-14">
        <header className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">阶段 0</p>
            <h1 className="text-3xl font-bold text-slate-900">扫雷前端环境就绪</h1>
            <p className="text-sm text-slate-600">
              React + Vite + Tailwind 已装配，后续可按 README 中的阶段推进。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://tailwindcss.com/docs/installation"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              Tailwind Docs
            </a>
            <a
              href="https://vite.dev/guide/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-white"
            >
              Vite Guide
            </a>
          </div>
        </header>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">快速自检</h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Ready
            </span>
          </div>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li>运行 npm run dev 验证开发服务器与 HMR。</li>
            <li>修改 src/App.tsx 文案，确认 Tailwind 类名生效。</li>
            <li>执行 npm run lint / npm run format，确保工具链正常。</li>
          </ul>
          <p className="text-xs text-slate-500">
            完成上述检查后，可开始 README 阶段 1 的数据模型与算法实现。
          </p>
        </section>
      </div>
    </main>
  )
}

export default App
