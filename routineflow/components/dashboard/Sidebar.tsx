import Link from "next/link";
import { siteConfig } from "@/config/site";
import { dashboardNav } from "@/config/navigation";
import { SidebarNavItem } from "./NavItem";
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
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4 text-primary-foreground"
            aria-hidden="true"
          >
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.5 15H11v-6l-2 .01-.01-1.51 3.01-.01V17zm-.5-9c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"
              fill="currentColor"
            />
          </svg>
        </div>
        <Link href="/" className="font-bold text-base text-sidebar-foreground tracking-tight">
          {siteConfig.name}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {dashboardNav.map((section, sectionIdx) => (
          <div key={sectionIdx} className="space-y-1">
            {section.title && (
              <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                {section.title}
              </p>
            )}
            {section.items.map((item) => (
              <SidebarNavItem key={item.href} item={item} />
            ))}
          </div>
        ))}
      </nav>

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
