"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/config/navigation";

interface NavItemProps {
  item: NavItem;
  collapsed?: boolean;
  onSelect?: () => void;
}

/**
 * A single sidebar navigation item.
 * Shows active state based on current pathname.
 * Animates the active background pill with Framer Motion layoutId.
 */
export function SidebarNavItem({ item, collapsed, onSelect }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;

  return (
    <Link
      href={item.href as any}
      onClick={onSelect}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        isActive
          ? "text-primary"
          : "text-muted-foreground",
        collapsed && "justify-center px-2"
      )}
    >
      {/* Active background */}
      {isActive && (
        <motion.div
          layoutId="sidebar-active-pill"
          className="absolute inset-0 rounded-lg bg-primary/10"
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}

      <Icon
        className={cn(
          "relative shrink-0 h-4 w-4 transition-colors",
          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
        )}
        aria-hidden="true"
      />

      {!collapsed && (
        <span className="relative truncate">{item.label}</span>
      )}

      {item.badge && !collapsed && (
        <span className="relative ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
          {item.badge}
        </span>
      )}
    </Link>
  );
}
