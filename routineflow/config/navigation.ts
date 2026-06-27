import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  badge?: string;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

// ─── Dashboard Navigation ──────────────────────────────────────────────────────
export const dashboardNav: NavSection[] = [
  {
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "Your daily overview",
      },
      {
        label: "Routines",
        href: "/dashboard/routines",
        icon: CalendarDays,
        description: "Manage your routines",
      },
      {
        label: "Tasks",
        href: "/dashboard/tasks",
        icon: CheckSquare,
        description: "Today's tasks",
      },
      {
        label: "Analytics",
        href: "/dashboard/analytics",
        icon: BarChart3,
        description: "Progress & insights",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        description: "App preferences",
      },
    ],
  },
];
