import { ArrowRight, Boxes, Component, CopyCheck, GitBranch } from "lucide-react";

const highlights = [
  { label: "组件库优先", value: "UI Kit / Admin Kit", icon: Component },
  { label: "业务可插拔", value: "features/*", icon: Boxes },
  { label: "复制即开发", value: "Template Ready", icon: CopyCheck },
  { label: "渐进式重构", value: "No Big Bang", icon: GitBranch },
];

export function ManagementHero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-gradient-to-br from-emerald-300/16 via-sky-300/10 to-fuchsia-300/10 p-8 shadow-2xl shadow-black/30">
      <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl" />
      <div className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl" />
      <div className="relative z-10 max-w-4xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.28em] text-emerald-100">
          Ruyi Universal Admin System
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-white md:text-6xl">
          将如意系统升级为可复制、可扩展、可二次开发的通用管理系统底座
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-white/72 md:text-lg">
          本蓝图从专家讨论结论出发，优先建设组件库与模块边界：把通用 UI、管理后台高阶组件、业务领域模块、应用装配层拆开，避免所有代码堆在单一文件中，让后续项目复制后能快速替换业务并持续演进。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#architecture"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200"
          >
            查看架构拆分
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#component-library"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/14"
          >
            组件库开发路线
          </a>
        </div>
      </div>
      <div className="relative z-10 mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-white/12 bg-black/18 p-4 backdrop-blur">
              <Icon className="mb-3 h-5 w-5 text-emerald-200" />
              <div className="text-xs text-white/50">{item.label}</div>
              <div className="mt-1 text-sm font-semibold text-white">{item.value}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
