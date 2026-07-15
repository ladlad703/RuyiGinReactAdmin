import type { ComponentType, ReactNode } from "react";
import {
  Blocks,
  Braces,
  Cable,
  Component,
  FolderTree,
  Layers3,
  Palette,
  ShieldCheck,
} from "lucide-react";

export interface ArchitectureLayer {
  title: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
  responsibilities: string[];
}

export interface PackageBoundary {
  name: string;
  path: string;
  purpose: string;
  examples: string[];
}

export interface ExpertOpinion {
  role: string;
  focus: string;
  proposal: ReactNode;
}

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    title: "基础设计系统",
    subtitle: "Design Tokens + 基础 UI 组件",
    icon: Palette,
    responsibilities: [
      "统一颜色、圆角、间距、字体、暗黑模式和响应式断点。",
      "沉淀 Button、Input、Select、Table、Modal、Drawer、Tabs 等无业务组件。",
      "所有业务项目只能通过组件库使用视觉规范，避免页面内散落样式。",
    ],
  },
  {
    title: "管理后台组件库",
    subtitle: "Admin Components + 页面模板",
    icon: Component,
    responsibilities: [
      "封装 SearchForm、DataTable、CrudPage、DetailPanel、PermissionGate。",
      "将列表、详情、编辑、新增、导入导出等通用能力配置化。",
      "提供组件示例和可复制的业务模板，降低二次开发成本。",
    ],
  },
  {
    title: "业务领域模块",
    subtitle: "Domain Modules",
    icon: Blocks,
    responsibilities: [
      "按业务域拆分 users、org、workflow、inventory、finance 等模块。",
      "每个模块独立维护 api、components、pages、types、constants。",
      "模块只依赖 shared 与 component-library，不反向依赖其他业务模块。",
    ],
  },
  {
    title: "应用装配层",
    subtitle: "Routes + Layout + Providers",
    icon: Layers3,
    responsibilities: [
      "集中注册路由、菜单、面包屑、权限和全局 Provider。",
      "保留项目级 branding、环境变量、接口基址和部署配置。",
      "新项目复制后优先修改 app-config，而不是修改组件库源码。",
    ],
  },
];

export const PACKAGE_BOUNDARIES: PackageBoundary[] = [
  {
    name: "packages/design-tokens",
    path: "web/src/shared/design-tokens",
    purpose: "视觉与交互原子变量，不包含 React 业务逻辑。",
    examples: ["colors.ts", "spacing.ts", "typography.ts", "radius.ts"],
  },
  {
    name: "packages/ui-kit",
    path: "web/src/shared/ui-kit",
    purpose: "无业务基础组件，负责外观、可访问性和交互一致性。",
    examples: ["button", "field", "modal", "table", "empty-state"],
  },
  {
    name: "packages/admin-kit",
    path: "web/src/shared/admin-kit",
    purpose: "管理系统高阶组件，封装 CRUD、权限、布局和数据展示模式。",
    examples: ["CrudPage", "SearchPanel", "MetricCard", "PermissionGate"],
  },
  {
    name: "features/*",
    path: "web/src/features",
    purpose: "可复制业务模块，每个模块有自己的页面、接口、类型和局部组件。",
    examples: ["user-management", "organization", "workflow", "reports"],
  },
  {
    name: "app-shell",
    path: "web/src/app-shell",
    purpose: "项目装配层，负责路由、菜单、主题、布局、鉴权和运行时配置。",
    examples: ["routes.tsx", "menus.ts", "providers.tsx", "branding.ts"],
  },
];

export const EXPERT_OPINIONS: ExpertOpinion[] = [
  {
    role: "架构专家",
    focus: "复制即开发",
    proposal: "先把项目拆为基础组件、管理组件、业务模块、应用装配四层。复制到新项目时只替换装配层和业务模块，底层组件库保持稳定版本。",
  },
  {
    role: "前端组件库专家",
    focus: "组件 API 稳定性",
    proposal: "组件必须按受控/非受控、插槽、样式 token、事件回调定义清楚边界。业务组件优先配置化，但保留 render props 插槽处理特殊场景。",
  },
  {
    role: "业务产品专家",
    focus: "通用管理能力",
    proposal: "后台系统高频能力是组织、用户、角色、菜单、字典、流程、报表、审计。应将这些能力做成可启用/禁用的功能模块。",
  },
  {
    role: "测试与交付专家",
    focus: "可维护性",
    proposal: "组件库必须有示例、契约测试、视觉回归和升级日志。每个业务模块提供 mock 数据，保证复制后不用后端也能跑通页面。",
  },
];

export const IMPLEMENTATION_STEPS = [
  {
    title: "第一阶段：建立目录边界",
    detail: "保留当前如意系统能力，新增 shared、features、app-shell、management 四类目录，逐步迁移，不做一次性大爆炸重构。",
    icon: FolderTree,
  },
  {
    title: "第二阶段：抽取组件库",
    detail: "从现有页面中提炼 Button 包装、查询表单、数据表格、弹窗表单、详情卡片、状态标签和指标卡。",
    icon: Component,
  },
  {
    title: "第三阶段：配置驱动 CRUD",
    detail: "用 schema 描述字段、列表列、查询条件、权限点和接口适配器，实现同类业务快速复制。",
    icon: Braces,
  },
  {
    title: "第四阶段：统一权限与数据流",
    detail: "将登录态、菜单、角色、按钮权限、租户和数据范围沉淀为横切能力，避免散落到页面内部。",
    icon: ShieldCheck,
  },
  {
    title: "第五阶段：模块市场化",
    detail: "每个模块都可以独立启用、隐藏或替换，形成项目模板、行业模板和客户定制模板。",
    icon: Cable,
  },
];
