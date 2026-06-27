import { MobileSidebar } from "./MobileSidebar";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { Separator } from "@/components/ui/separator";

/**
 * Top header bar — visible across all dashboard pages.
 * Left: mobile hamburger menu (MobileSidebar trigger)
 * Right: ThemeToggle + UserMenu
 *
 * Intentionally a Server Component shell; client sub-components handle state.
 */
export function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 sm:px-6">
      {/* Left — mobile menu trigger */}
      <div className="flex items-center gap-2">
        <MobileSidebar />
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Separator orientation="vertical" className="mx-1 h-5" />
        <UserMenu />
      </div>
    </header>
  );
}
