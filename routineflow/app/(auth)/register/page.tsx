import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { siteConfig } from "@/config/site";



export const metadata: Metadata = {
  title: "Create Account",
  description: `Create a free ${siteConfig.name} account and start building consistent daily habits.`,
};

export default function RegisterPage() {
  return (
    <AuthCard>
      <Suspense fallback={<div className="h-40 flex items-center justify-center">Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
