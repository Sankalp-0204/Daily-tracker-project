import Link from "next/link";
import { siteConfig } from "@/config/site";

import { NavList } from "./NavList";
import { AppLogo } from "@/components/common/AppLogo";
import { Separator } from "@/components/ui/separator";

/**
 * Desktop sidebar — fixed left panel visible on lg+ screens.
 * Contains the brand logo, navigation sections, and a bottom footer.
 * Server Component (no client state needed).
 */
export function Sidebar() {
  return (
    <aside
      className="hidden lg:flex flex-col w-64 shrink-0 border-r bg-sidebar"
      aria-label="Main navigation"
    >
      {/* Brand logo */}
      <div className="flex h-16 items-center gap-2.5 border-b px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
          <AppLogo className="h-4 w-4 text-primary-foreground" />
        </div>
        <Link href="/" className="font-bold text-base text-sidebar-foreground tracking-tight">
          {siteConfig.name}
        </Link>
      </div>

      {/* Navigation */}
      <NavList />

      <Separator />

      {/* Bottom footer */}
      <div className="px-3 py-4">
        <p className="px-3 text-[11px] text-muted-foreground/50">
          &copy; {new Date().getFullYear()} {siteConfig.name}
        </p>
      </div>
    </aside>
  );
}
