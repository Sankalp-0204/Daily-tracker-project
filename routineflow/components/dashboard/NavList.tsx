"use client";

import { dashboardNav } from "@/config/navigation";
import { SidebarNavItem } from "./NavItem";

interface NavListProps {
  onSelect?: () => void;
}

export function NavList({ onSelect }: NavListProps) {
  return (
    <nav
      className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      aria-label="Navigation"
    >
      {dashboardNav.map((section, sectionIdx) => (
        <div key={sectionIdx} className="space-y-1">
          {section.title && (
            <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
              {section.title}
            </p>
          )}
          {section.items.map((item) => (
            <SidebarNavItem
              key={item.href}
              item={item}
              onSelect={onSelect}
            />
          ))}
        </div>
      ))}
    </nav>
  );
}
