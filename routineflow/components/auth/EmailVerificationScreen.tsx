"use client";

import { motion } from "framer-motion";
import { Mail, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupabase } from "@/hooks/useSupabase";
import { useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";

interface EmailVerificationScreenProps {
  email: string;
}

/**
 * Shown after successful registration.
 * Instructs the user to verify their email before logging in.
 * Provides a "Resend email" action.
 */
export function EmailVerificationScreen({
  email,
}: EmailVerificationScreenProps) {
  const supabase = useSupabase();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleResend() {
    setResending(true);
    setError(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });
    setResending(false);
    if (error) {
      setError(error.message);
    } else {
      setResent(true);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center gap-5 text-center"
    >
      {/* Icon */}
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10"
      >
        <Mail className="h-8 w-8 text-primary" />
      </motion.div>

      {/* Heading */}
      <div className="space-y-1.5">
        <h2 className="text-xl font-bold text-foreground">Check your inbox</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We sent a verification link to{" "}
          <span className="font-medium text-foreground">{email}</span>.
          Click the link to activate your account.
        </p>
      </div>

      {/* Resent confirmation */}
      {resent && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-lg bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary"
        >
          ✓ Verification email resent!
        </motion.p>
      )}

      {/* Error */}
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="flex w-full flex-col gap-2">
        <Button
          variant="outline"
          className="w-full"
          onClick={handleResend}
          disabled={resending || resent}
          id="resend-email-btn"
        >
          {resending ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Resending…
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              {resent ? "Email resent" : "Resend verification email"}
            </>
          )}
        </Button>

        <Button variant="ghost" className="w-full" render={<Link href={ROUTES.LOGIN} />} id="back-to-login-link">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Sign In
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Can&apos;t find the email? Check your spam folder.
      </p>
    </motion.div>
  );
}
