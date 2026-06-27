import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

interface AuthCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared wrapper card for all auth pages (login, register, verify-email).
 * Renders the brand logo + gradient header above the form slot.
 */
export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div
        className={cn(
          "w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-xl",
          className
        )}
      >
        {/* Gradient brand header */}
        <div className="gradient-brand px-8 py-7">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-white"
                aria-hidden="true"
              >
                <path
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-white/70">Welcome to</p>
              <p className="text-lg font-bold leading-tight text-white">
                {siteConfig.name}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-white/80">{siteConfig.tagline}</p>
        </div>

        {/* Form slot */}
        <div className="px-8 py-7">{children}</div>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        By continuing, you agree to our{" "}
        <a href="#" className="underline hover:text-foreground">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="underline hover:text-foreground">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}
