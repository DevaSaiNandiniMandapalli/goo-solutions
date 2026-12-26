import { Link } from "react-router-dom";
import { Info } from "lucide-react";

export function AuthShell({ title, subtitle, children, footer, notice }: {
  title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode;
  notice?: string;
}) {
  return (
    <main className="flex min-h-screen flex-col lg:grid lg:grid-cols-[1fr_1.1fr]">
      {/* Brand panel */}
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
        </div>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center bg-surface px-6 py-10 sm:px-10 lg:py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/goo-mark.png" alt="G∞ Solutions" className="h-9 w-auto" />
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              G<span className="text-gradient">∞</span> Solutions
            </span>
          </div>

          <h2 className="font-display text-[26px] font-bold tracking-tight text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>

          {notice && (
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-indigo-50 px-3.5 py-3 text-xs leading-relaxed text-indigo-700 ring-1 ring-indigo-500/15">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
            </p>
          )}

          <div className={notice ? "mt-5" : "mt-7"}>{children}</div>

          {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}

          <p className="mt-8 text-center text-xs text-muted">
            <Link to="/login" className="font-semibold text-brand hover:underline">Back to sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}