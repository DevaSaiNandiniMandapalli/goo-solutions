import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, LogIn, Eye, EyeOff, AlertCircle, Mail, Lock, ArrowRight, ShieldCheck, Zap, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { RedGlobe } from "@/components/visuals";

const DEMO = [
  { label: "Admin", email: "admin@goosolutions.io", password: "Admin@123" },
  { label: "Member", email: "member@goosolutions.io", password: "Member@123" },
];

const inputIcon = "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted";
const inputBox =
  "w-full rounded-xl border border-line bg-surface-2/60 py-2.5 pl-10 pr-11 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20 transition-colors";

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
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/goo-mark.png" alt="G∞ Solutions" className="h-9 w-auto drop-shadow-[0_0_12px_rgba(242,13,24,0.55)]" />
        <span className="font-display text-lg font-bold tracking-tight text-white">G∞ Solutions</span>
      </div>

      <h2 className="font-display text-[26px] font-extrabold tracking-tight text-white">Welcome <span className="text-brand-strong">Back</span></h2>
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
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger ring-1 ring-danger/25">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-line accent-[#f20d18]" />
            Remember Me
          </label>
          <Link to="/forgot-password" className="text-xs font-semibold text-brand-strong hover:underline">Forgot Password?</Link>
        </div>

        <button type="submit" disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.99] disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Sign In
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-surface-2/40 p-4">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-muted">Demo accounts — one-click fill</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO.map((d) => (
            <button key={d.label} type="button" onClick={() => quick(d)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs shadow-sm transition-all hover:border-brand/50 hover:shadow-[0_0_20px_-8px_rgba(242,13,24,0.5)]">
              <span className="block font-bold text-white">{d.label}</span>
              <span className="block truncate text-muted">{d.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Don't have an account?{" "}
        <Link to="/register" className="font-semibold text-brand-strong hover:underline">Sign Up</Link>
      </p>
    </div>
  );
}

export default function Login() {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Left — branded visual panel */}
      <section className="relative hidden overflow-hidden bg-[#0a0507] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(640px 420px at 70% 30%, rgba(242,13,24,0.20), transparent 60%), radial-gradient(500px 380px at 10% 100%, rgba(242,13,24,0.14), transparent 60%)",
        }} />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(700px_500px_at_60%_40%,black,transparent)]" />
        <RedGlobe className="absolute -bottom-32 -right-24 h-[480px] w-[480px] opacity-60 [mask-image:radial-gradient(circle_at_center,black_45%,transparent_72%)]" />

        <Link to="/" className="relative flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/goo-mark.png" alt="G∞ Solutions" className="h-10 w-auto drop-shadow-[0_0_16px_rgba(242,13,24,0.6)]" />
          <span className="font-display text-xl font-bold tracking-tight text-white">G∞ Solutions</span>
        </Link>

        <div className="relative max-w-md animate-fade-up">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white">
            Build a <span className="text-brand-strong text-glow">Smarter</span><br />Digital Future
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Innovate, Secure and Grow — users, projects, analytics and security in one premium workspace.
          </p>
          <div className="mt-8 flex items-center gap-5 text-xs font-semibold text-muted">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Secure</span>
            <span className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-400" /> Fast</span>
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-brand-strong" /> Reliable</span>
          </div>
        </div>

        <p className="relative text-xs text-muted">© {new Date().getFullYear()} G∞ Solutions · Innovate • Secure • Grow</p>
      </section>

      {/* Right — form */}
      <section className="relative flex items-center justify-center overflow-hidden bg-[#0b0e15] px-6 py-12 sm:px-10">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/8 blur-3xl" />
        <div className="relative w-full max-w-sm animate-fade-up">
          <Form />
        </div>
      </section>
    </main>
  );
}