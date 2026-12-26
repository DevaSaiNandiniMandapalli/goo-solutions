import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, LogIn, Eye, EyeOff, AlertCircle, Mail, Lock } from "lucide-react";
import { useStore } from "@/lib/store";

const DEMO = [
  { label: "Admin", email: "admin@goosolutions.io", password: "Admin@123" },
  { label: "Member", email: "member@goosolutions.io", password: "Member@123" },
];

const inputIcon = "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted";
const inputBox =
  "w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-11 text-sm text-foreground placeholder:text-muted/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition-colors";

function Form() {
  const { login, ready, user, db } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gs-remember");
      if (saved) { setEmail(saved); setRemember(true); }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (ready && user && db) navigate(db.settings.defaultLanding, { replace: true });
  }, [ready, user, db, navigate]);

  const from = (location.state as { from?: string } | null)?.from;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (remember) localStorage.setItem("gs-remember", email);
      else localStorage.removeItem("gs-remember");
    } catch { /* ignore */ }
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error ?? "Invalid email or password.");
      setBusy(false);
      return;
    }
    navigate(from && from.startsWith("/") ? from : (db?.settings.defaultLanding ?? "/dashboard"), { replace: true });
  }

  function quick(demo: (typeof DEMO)[number]) {
    setEmail(demo.email);
    setPassword(demo.password);
    setError(null);
  }

  return (
    <div className="w-full max-w-sm">
      <h2 className="font-display text-[26px] font-bold tracking-tight text-foreground">Welcome Back</h2>
      <p className="mt-1 text-sm text-muted">Sign in to continue to G∞ Solutions</p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        <div>
          <label htmlFor="email" className="sr-only">Email Address</label>
          <div className="relative">
            <Mail className={inputIcon} />
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address" className={inputBox} />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="sr-only">Password</label>
          <div className="relative">
            <Lock className={inputIcon} />
            <input id="password" type={showPw ? "text" : "password"} required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className={inputBox} />
            <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-line accent-red-600" />
            Remember Me
          </label>
          <Link to="/forgot-password" className="text-xs font-semibold text-brand hover:underline">Forgot Password?</Link>
        </div>

        <button type="submit" disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Sign In
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-surface-2/60 p-4">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Demo accounts — one-click fill</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO.map((d) => (
            <button key={d.label} type="button" onClick={() => quick(d)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs shadow-sm transition-colors hover:border-brand/50">
              <span className="block font-semibold text-foreground">{d.label}</span>
              <span className="block truncate text-muted">{d.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Don't have an account?{" "}
        <Link to="/register" className="font-semibold text-brand hover:underline">Sign Up</Link>
      </p>
    </div>
  );
}

export default function Login() {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[0.95fr_1fr_1.1fr]">
      {/* Panel 1 — light brand */}
      <section className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-brand-soft via-surface to-rose-50 px-10">
        <div className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative text-center animate-fade-up">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/goo-mark.png" alt="G∞ Solutions emblem" className="mx-auto h-24 w-auto" />
          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-foreground">
            G<span className="text-gradient">∞</span> Solutions
          </h1>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Innovate • Secure • Grow</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-muted">
            {["Users", "Projects", "Analytics"].map((c) => (
              <span key={c} className="rounded-full bg-surface px-3 py-1.5 shadow-sm ring-1 ring-line">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Panel 2 — dark visual */}
      <section className="relative hidden items-center justify-center overflow-hidden bg-[#0d0505] xl:flex">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-[120px]" />
        <div className="pointer-events-none absolute left-1/4 top-2/3 h-72 w-72 rounded-full bg-accent/20 blur-[100px]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div className="relative text-center animate-fade-up">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/goo-mark.png" alt="G∞ Solutions emblem" className="mx-auto h-28 w-auto drop-shadow-[0_0_45px_rgba(220,38,38,0.55)]" />
          <p className="mt-7 font-display text-3xl font-bold tracking-tight text-white">G∞ Solutions</p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.35em] text-white/45">Innovate • Secure • Grow</p>
        </div>
      </section>

      {/* Panel 3 — form */}
      <section className="flex items-center justify-center bg-surface px-6 py-10 sm:px-10 lg:py-12">
        <Form />
      </section>
    </main>
  );
}