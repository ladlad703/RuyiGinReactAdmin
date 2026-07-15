import { ARCHITECTURE_LAYERS, PACKAGE_BOUNDARIES } from "../config/architecture";

export function ArchitectureSection() {
  return (
    <section id="architecture" className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-200/80">Architecture</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">推荐的四层架构</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
          目标不是把现有代码一次性推倒，而是在现有如意系统上建立清晰边界。后续新项目复制时，优先复用底层能力，只替换业务域和项目装配。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {ARCHITECTURE_LAYERS.map((layer, index) => {
          const Icon = layer.icon;
          return (
            <article key={layer.title} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-300/14 text-emerald-100">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs text-white/35">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{layer.title}</h3>
              <p className="mt-1 text-sm text-emerald-100/70">{layer.subtitle}</p>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-white/62">
                {layer.responsibilities.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
        <h3 className="text-lg font-semibold text-white">建议目录边界</h3>
        <div className="mt-4 grid gap-3 xl:grid-cols-5">
          {PACKAGE_BOUNDARIES.map((item) => (
            <div key={item.name} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
              <div className="font-mono text-xs text-emerald-100">{item.name}</div>
              <div className="mt-2 text-xs text-white/38">{item.path}</div>
              <p className="mt-3 text-sm leading-6 text-white/64">{item.purpose}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.examples.map((example) => (
                  <span key={example} className="rounded-full bg-white/8 px-2 py-1 font-mono text-[11px] text-white/55">
                    {example}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
