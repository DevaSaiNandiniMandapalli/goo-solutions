import { Link } from "react-router-dom";
import { Info } from "lucide-react";
import { RedGlobe } from "@/components/visuals";

export function AuthShell({ title, subtitle, children, footer, notice }: {
  title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode;
  notice?: string;
}) {
  return (
    <main className="flex min-h-screen flex-col lg:grid lg:grid-cols-[1fr_1.1fr]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-[#0a0507] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(640px 420px at 70% 30%, rgba(242,13,24,0.20), transparent 60%), radial-gradient(500px 380px at 10% 100%, rgba(242,13,24,0.14), transparent 60%)",
        }} />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(700px_500px_at_60%_40%,black,transparent)]" />
        <RedGlobe className="absolute -bottom-32 -right-24 h-[440px] w-[440px] opacity-60 [mask-image:radial-gradient(circle_at_center,black_45%,transparent_72%)]" />

        <Link to="/" className="relative flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/goo-mark.png" alt="G∞ Solutions" className="h-10 w-auto drop-shadow-[0_0_16px_rgba(242,13,24,0.6)]" />
          <span className="font-display text-xl font-bold tracking-tight text-white">G∞ Solutions</span>
        </Link>

        <div className="relative max-w-md animate-fade-up">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white">
            Innovate. Secure.<br /><span className="text-brand-strong text-glow">Grow.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Join the G∞ Solutions workspace — users, projects, analytics and security in one place.
          </p>
        </div>

        <p className="relative text-xs text-muted">© {new Date().getFullYear()} G∞ Solutions · Innovate • Secure • Grow</p>
      </section>

      {/* Form panel */}
      <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#0b0e15] px-6 py-10 sm:px-10 lg:py-12">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/8 blur-3xl" />
        <div className="relative w-full max-w-sm animate-fade-up">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/goo-mark.png" alt="G∞ Solutions" className="h-9 w-auto drop-shadow-[0_0_12px_rgba(242,13,24,0.55)]" />
            <span className="font-display text-lg font-bold tracking-tight text-white">G∞ Solutions</span>
          </div>

          <h2 className="font-display text-[26px] font-extrabold tracking-tight text-white">{title}</h2>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>

          {notice && (
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-indigo-500/10 px-3.5 py-3 text-xs leading-relaxed text-indigo-300 ring-1 ring-indigo-500/25">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
            </p>
          )}

          <div className={notice ? "mt-5" : "mt-7"}>{children}</div>

          {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}

          <p className="mt-8 text-center text-xs text-muted">
            <Link to="/login" className="font-semibold text-brand-strong hover:underline">Back to sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
