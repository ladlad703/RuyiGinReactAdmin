import { EXPERT_OPINIONS } from "../config/architecture";

export function ExpertPanel() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-200/80">Expert Workshop</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">专家讨论结论</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
          围绕“通用管理系统”和“复制后二次开发”两个目标，建议将本项目演进为组件库驱动的产品工程模板，而不是单个页面工程。
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {EXPERT_OPINIONS.map((item) => (
          <article key={item.role} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
            <div className="text-sm text-emerald-100/70">{item.focus}</div>
            <h3 className="mt-2 text-xl font-semibold text-white">{item.role}</h3>
            <p className="mt-4 text-sm leading-7 text-white/64">{item.proposal}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
