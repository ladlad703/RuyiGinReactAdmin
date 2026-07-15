import {
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  DatabaseZap,
  Factory,
  FileCog,
  LayoutDashboard,
  LockKeyhole,
  type LucideIcon,
} from "lucide-react";

export interface ManagementNavItem {
  path: string;
  label: string;
  description: string;
  icon: LucideIcon;
  domain: "platform" | "business" | "data" | "security";
}

export const MANAGEMENT_NAV_ITEMS: ManagementNavItem[] = [
  {
    path: "/management-starter",
    label: "管理系统蓝图",
    description: "组件库、业务模块、权限、数据流与复制开发规范。",
    icon: LayoutDashboard,
    domain: "platform",
  },
  {
    path: "/management-starter/modules",
    label: "业务模块",
    description: "按领域沉淀用户、组织、流程、报表等可复用模块。",
    icon: Boxes,
    domain: "business",
  },
  {
    path: "/management-starter/tenant",
    label: "组织与租户",
    description: "面向多项目复制的组织架构、租户、角色配置模型。",
    icon: Building2,
    domain: "security",
  },
  {
    path: "/management-starter/forms",
    label: "表单与流程",
    description: "动态表单、审批流、配置驱动页面的二次开发基础。",
    icon: ClipboardList,
    domain: "business",
  },
  {
    path: "/management-starter/data",
    label: "数据接入",
    description: "统一 API、Mock、字典、枚举、列表查询与缓存策略。",
    icon: DatabaseZap,
    domain: "data",
  },
  {
    path: "/management-starter/security",
    label: "权限中心",
    description: "菜单权限、按钮权限、数据权限和审计日志的通用设计。",
    icon: LockKeyhole,
    domain: "security",
  },
  {
    path: "/management-starter/reports",
    label: "报表看板",
    description: "指标卡、图表、导出、打印和大屏组件的复用规范。",
    icon: BarChart3,
    domain: "data",
  },
  {
    path: "/management-starter/templates",
    label: "项目模板",
    description: "复制到新项目后需要替换的品牌、路由、接口与业务目录。",
    icon: FileCog,
    domain: "platform",
  },
  {
    path: "/management-starter/factory",
    label: "组件工厂",
    description: "以组件库为核心，沉淀 CRUD、详情、弹窗、筛选器等模板。",
    icon: Factory,
    domain: "platform",
  },
];
