import { useState } from "react";
import { Loader2, Mail, AlertCircle, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { inputCls, labelCls } from "@/components/ui";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
    setBusy(true);
    setTimeout(() => { setBusy(false); setSent(true); }, 600);
  }

  if (sent) {
    return (
      <AuthShell title="Check your inbox" subtitle={`Reset instructions sent to ${email}`}
        notice="This demo doesn't send real email yet — in production this is where the reset link would arrive. For now, use a demo account or ask the workspace administrator to reset your password.">
        <div className="card p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/15">
            <MailCheck className="h-6 w-6" />
          </span>
          <p className="mt-3 font-display text-base font-bold text-foreground">Request recorded ✓</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Once the email service is connected, a secure reset link valid for 30 minutes will be sent to this address automatically.
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link."
      notice="Password reset by email isn't connected yet. You can still request a reset here — the flow is ready for the backend.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="femail" className={labelCls}>Email address</label>
          <div className="relative mt-1.5">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="femail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={inputCls + " pl-10"} />
          </div>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send reset link
        </button>

        <p className="text-center text-xs text-muted">
          Know your password? Try the{" "}
          <span className="font-mono">admin@goosolutions.io / Admin@123</span> demo account.
        </p>
      </form>
    </AuthShell>
  );
}