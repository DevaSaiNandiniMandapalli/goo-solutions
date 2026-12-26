import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Eye, EyeOff, AlertCircle, CheckCircle2, Mail, Lock, User } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { inputCls, labelCls } from "@/components/ui";

const inputIcon = "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) { setError("Please enter your full name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { setError("Password must include both letters and numbers."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    // Backend not connected yet — show an honest notice instead of pretending to register.
    setTimeout(() => {
      setBusy(false);
      setSubmitted(true);
    }, 600);
  }

  if (submitted) {
    return (
      <AuthShell title="Almost there" subtitle="Your details were validated successfully."
        notice="Account creation is handled by the school workspace administrator while email verification is not connected yet. Use a demo account to explore the platform right now.">
        <div className="card p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/15">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="mt-3 font-display text-base font-bold text-foreground">Validation passed ✓</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Name, email format and password rules all checked out. Once the backend is connected, this form will create your account instantly.
          </p>
          <div className="mt-4 rounded-xl bg-surface-2/70 p-3 text-xs text-muted">
            <p className="font-semibold text-foreground">Explore now with a demo account</p>
            <p className="mt-1 font-mono">admin@goosolutions.io · Admin@123</p>
            <p className="font-mono">member@goosolutions.io · Member@123</p>
          </div>
          <Link to="/login" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong">
            Go to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" subtitle="Join G∞ Solutions — Innovate • Secure • Grow"
      notice="Email verification isn't connected yet, so self-serve sign-up is pending. Your details are validated here and will register instantly once the backend is wired."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand hover:underline">Sign In</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelCls}>Full name</label>
          <div className="relative mt-1.5">
            <User className={inputIcon} />
            <input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nanduu Admin" className={inputCls + " pl-10"} />
          </div>
        </div>
        <div>
          <label htmlFor="remail" className={labelCls}>Email address</label>
          <div className="relative mt-1.5">
            <Mail className={inputIcon} />
            <input id="remail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={inputCls + " pl-10"} />
          </div>
        </div>
        <div>
          <label htmlFor="rpassword" className={labelCls}>Password</label>
          <div className="relative mt-1.5">
            <Lock className={inputIcon} />
            <input id="rpassword" type={showPw ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, letters + numbers" className={inputCls + " pl-10 pr-11"} />
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="rconfirm" className={labelCls}>Confirm password</label>
          <input id="rconfirm" type={showPw ? "text" : "password"} required value={confirm} onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat password" className={inputCls + " mt-1.5"} />
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create account
        </button>
      </form>
    </AuthShell>
  );
}