import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { isDatabaseConfigured } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { AuthFrame } from "@/components/admin/auth-frame";
import { NotConfigured } from "@/components/admin/not-configured";
import { PasswordForm } from "@/components/admin/password-form";

export const metadata: Metadata = { title: "Change password" };

async function PasswordPanel() {
  const user = await requireUser({ allowPendingPasswordChange: true });
  return (
    <>
      {user.mustChangePassword ? (
        <p className="mb-6 flex items-start gap-2.5 rounded-xl border border-[rgb(251_191_36/0.3)] bg-[rgb(251_191_36/0.07)] px-4 py-3 text-[14px] text-[#fde68a]">
          <ShieldAlert size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          You&rsquo;re using a temporary password. Set your own before you continue.
        </p>
      ) : (
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--adm-muted)] hover:text-white"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to dashboard
        </Link>
      )}
      <PasswordForm username={user.username} />
    </>
  );
}

export default function ChangePasswordPage() {
  if (!isDatabaseConfigured()) return <NotConfigured />;
  return (
    <AuthFrame title="Change password" subtitle="Choose a strong password that you don't use anywhere else.">
      <Suspense fallback={<div className="adm-skeleton h-[420px]" />}>
        <PasswordPanel />
      </Suspense>
    </AuthFrame>
  );
}
