import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { siteConfig } from "@/config/site";



export const metadata: Metadata = {
  title: "Sign In",
  description: `Sign in to your ${siteConfig.name} account and continue building your daily routine.`,
};

export default function LoginPage() {
  return (
    <AuthCard>
      <Suspense fallback={<div className="h-40 flex items-center justify-center">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
