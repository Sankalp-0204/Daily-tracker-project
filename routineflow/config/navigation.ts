import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  BarChart3,
  Settings,
  Star,
  BookOpen,
  Target,
  Trophy,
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
        label: "Habits",
        href: "/dashboard/habits",
        icon: Star,
        description: "Daily habit tracking",
      },
      {
        label: "History",
        href: "/dashboard/history",
        icon: CalendarDays,
        description: "Your daily timeline",
      },
      {
        label: "Journal",
        href: "/dashboard/journal",
        icon: BookOpen,
        description: "Your daily reflections",
      },
      {
        label: "Analytics",
        href: "/dashboard/analytics",
        icon: BarChart3,
        description: "Progress & insights",
      },
      {
        label: "Goals",
        href: "/dashboard/goals",
        icon: Target,
        description: "Your targets",
      },
      {
        label: "Achievements",
        href: "/dashboard/achievements",
        icon: Trophy,
        description: "Your milestones",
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
