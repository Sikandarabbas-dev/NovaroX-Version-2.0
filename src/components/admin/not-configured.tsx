import { DatabaseZap } from "lucide-react";
import { AuthFrame } from "./auth-frame";

// Shown instead of a sign-in form when the deployment has no database configured, so the admin
// never presents a form that cannot work.
export function NotConfigured() {
  return (
    <AuthFrame
      title="Admin not configured"
      subtitle="This deployment has no CMS database connected yet, so sign-in is unavailable."
    >
      <div className="adm-card p-5 text-[14px] leading-relaxed text-[var(--adm-muted)]">
        <DatabaseZap size={22} className="mb-3 text-[var(--adm-accent-2)]" aria-hidden="true" />
        Set <code className="text-white">DATABASE_URL</code> in the hosting environment, run{" "}
        <code className="text-white">npm run db:migrate</code> and{" "}
        <code className="text-white">npm run admin:bootstrap</code>, then redeploy. The steps are in{" "}
        <code className="text-white">docs/cms.md</code>.
      </div>
    </AuthFrame>
  );
}
