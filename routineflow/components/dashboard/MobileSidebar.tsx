"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";
import { dashboardNav } from "@/config/navigation";
import { SidebarNavItem } from "./NavItem";
import { Separator } from "@/components/ui/separator";

/**
 * Mobile sidebar — a Sheet drawer triggered by a hamburger button.
 * Rendered inside the Header on small screens.
 * Closes automatically when a nav item is selected.
 */
export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        id="mobile-menu-btn"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 p-0 bg-sidebar">
          <SheetHeader className="flex h-16 items-center border-b px-5">
            <SheetTitle className="font-bold text-base text-sidebar-foreground tracking-tight">
              {siteConfig.name}
            </SheetTitle>
          </SheetHeader>

          <nav
            className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
            aria-label="Mobile navigation"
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
                    onSelect={() => setOpen(false)}
                  />
                ))}
              </div>
            ))}
          </nav>

          <Separator />

          <div className="px-3 py-4">
            <p className="px-3 text-[11px] text-muted-foreground/50">
              &copy; {new Date().getFullYear()} {siteConfig.name}
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
