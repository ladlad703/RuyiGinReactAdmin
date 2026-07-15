import { IMPLEMENTATION_STEPS } from "../config/architecture";

const componentGroups = [
  {
    title: "基础 UI 组件",
    items: ["Button", "Input", "Select", "DatePicker", "Modal", "Drawer", "Tabs", "Tooltip"],
  },
  {
    title: "管理后台组件",
    items: ["SearchPanel", "DataTable", "CrudPage", "DetailCard", "FormDialog", "ImportExport", "AuditTimeline"],
  },
  {
    title: "业务模板组件",
    items: ["UserPicker", "OrgTree", "RoleMatrix", "DictSelect", "WorkflowViewer", "ReportDesigner"],
  },
];

export function ComponentLibraryRoadmap() {
  return (
    <section id="component-library" className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-200/80">Component Library</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">组件库开发路线</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
          组件库应从无业务基础组件开始，再抽取管理后台高阶组件，最后沉淀业务模板组件。这样既能保证复用，又不会把客户业务固化到底层组件中。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {componentGroups.map((group) => (
          <article key={group.title} className="rounded-3xl border border-white/10 bg-white/[0.045] p-5">
            <h3 className="text-lg font-semibold text-white">{group.title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span key={item} className="rounded-full border border-emerald-200/15 bg-emerald-200/8 px-3 py-1 text-xs text-emerald-50/80">
                  {item}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
        <h3 className="text-lg font-semibold text-white">渐进式实施步骤</h3>
        <div className="mt-5 grid gap-4 xl:grid-cols-5">
          {IMPLEMENTATION_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-2xl bg-white/[0.04] p-4">
                <Icon className="h-5 w-5 text-emerald-200" />
                <h4 className="mt-4 text-sm font-semibold text-white">{step.title}</h4>
                <p className="mt-2 text-xs leading-6 text-white/58">{step.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
