import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { siteConfig } from "@/config/site";
import { Mail } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify Your Email",
  description: `Verify your ${siteConfig.name} email address to activate your account.`,
  robots: { index: false, follow: false },
};

/**
 * Static "verify email" landing page — shown after clicking the email link.
 * In practice Supabase redirects to this URL with a token in the hash;
 * the Supabase client SDK auto-exchanges it and sets the session.
 */
export default function VerifyEmailPage() {
  return (
    <AuthCard>
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Mail className="h-8 w-8 text-primary" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-foreground">Verify your email</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Click the link in your email to verify your account.
            Once verified, you&apos;ll be able to sign in.
          </p>
        </div>

        <Link
          href={ROUTES.LOGIN}
          id="verify-to-login-link"
          className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Go to Sign In
        </Link>
      </div>
    </AuthCard>
  );
}
