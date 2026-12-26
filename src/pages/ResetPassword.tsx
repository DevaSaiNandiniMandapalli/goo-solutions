import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Eye, EyeOff, AlertCircle, Lock, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { inputCls, labelCls } from "@/components/ui";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { setError("Password must include both letters and numbers."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    setTimeout(() => { setBusy(false); setDone(true); }, 600);
  }

  if (done) {
    return (
      <AuthShell title="Password updated" subtitle="Your new password meets all requirements."
        notice="This page completes the reset flow visually — applying it to a real account happens once the backend is connected.">
        <div className="card p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/15">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <p className="mt-3 font-display text-base font-bold text-foreground">All checks passed ✓</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            In production, this step would update your credentials and sign you in. Use a demo account to explore the platform now.
          </p>
          <Link to="/login" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong">
            Continue to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password you haven't used before."
      notice="Reset tokens are validated by the backend once connected — this page completes the flow and enforces the same password rules.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="npassword" className={labelCls}>New password</label>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="npassword" type={showPw ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, letters + numbers" className={inputCls + " pl-10 pr-11"} />
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="nconfirm" className={labelCls}>Confirm new password</label>
          <input id="nconfirm" type={showPw ? "text" : "password"} required value={confirm} onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat password" className={inputCls + " mt-1.5"} />
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Update password
        </button>
      </form>
    </AuthShell>
  );
}