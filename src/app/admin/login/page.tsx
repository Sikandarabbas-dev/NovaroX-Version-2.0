import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/dal";
import { AuthFrame } from "@/components/admin/auth-frame";
import { LoginForm } from "@/components/admin/login-form";
import { NotConfigured } from "@/components/admin/not-configured";

export const metadata: Metadata = { title: "Sign in" };

// Already signed in? Go straight to the dashboard. Reads the session cookie, so it sits in its
// own Suspense boundary and the form renders immediately.
async function RedirectIfSignedIn() {
  const user = await getCurrentUser();
  if (user) redirect(user.mustChangePassword ? "/admin/account/password" : "/admin");
  return null;
}

export default function LoginPage() {
  if (!isDatabaseConfigured()) return <NotConfigured />;
  return (
    <AuthFrame title="Sign in" subtitle="Owner sign-in for the NovaroX website admin.">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <LoginForm />
    </AuthFrame>
  );
}
