import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu, X, ArrowRight, Zap, Cloud, BarChart3, Headphones, ShieldCheck, Users, FolderKanban,
  ChevronDown, Play, Check, Star, Rocket, Lock, LifeBuoy, Github, Mail, Loader2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { RedGlobe, OrbEmblem } from "@/components/visuals";
import { toast } from "@/components/toast";
import { cn, initials, avatarColor, GB } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#features", label: "Features" },
  { href: "#solutions", label: "Solutions" },
  { href: "#pricing", label: "Pricing" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/* ---------------- mini dashboard preview (real demo data) ---------------- */
function DashboardPreview() {
  const { db } = useStore();
  const users = db?.users.filter((u) => u.status === "Active").length ?? 0;
  const projects = db?.projects.filter((p) => p.status === "Active").length ?? 0;
  const uptime = db ? Math.round((db.uptime.reduce((a, b) => a + b, 0) / db.uptime.length) * 100) / 100 : 0;
  const storage = db ? Math.min(50, 8 + db.projects.reduce((a, p) => a + (p.status === "Completed" ? 1.2 : 2.6), 0)) : 0;
  const top = (db?.projects ?? []).sort((a, b) => b.progress - a.progress).slice(0, 2);

  const pts = [3, 5, 6.5, 6, 7.5, 7, 8.2];
  const W = 220, H = 60;
  const coords = pts.map((p, i) => [(i / (pts.length - 1)) * W, H - 4 - (p / 9) * (H - 8)] as [number, number]);
  const line = coords.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-line bg-[#0b0e15]/95 shadow-[0_30px_80px_-20px_rgba(242,13,24,0.35),0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur">
      {/* topbar */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/goo-mark.png" alt="" className="h-5 w-auto" />
        <div className="flex h-6 flex-1 items-center gap-1.5 rounded-md border border-line bg-surface-2/70 px-2 text-[10px] text-muted">
          <span>⌕</span> Search anything...
        </div>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-white">3</span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white" style={{ background: avatarColor("nanduu") }}>N</span>
      </div>
      {/* welcome strip */}
      <div className="relative mx-3 mt-3 overflow-hidden rounded-lg border border-brand/25 bg-[#12060a] px-4 py-3">
        <div className="absolute inset-0" style={{ background: "radial-gradient(220px 80px at 85% 50%, rgba(242,13,24,0.35), transparent 65%)" }} />
        <p className="relative text-[11px] font-bold text-white">Welcome Back, <span className="text-brand-strong">Nanduu</span>! 👋</p>
        <p className="relative text-[9px] text-muted">Innovate, Secure and Grow with G∞ Solutions</p>
      </div>
      {/* kpis */}
      <div className="mt-3 grid grid-cols-4 gap-2 px-3">
        {[
          { icon: Users, v: users, l: "Total Users", c: "text-brand-strong bg-brand/15 ring-brand/30" },
          { icon: ShieldCheck, v: uptime + "%", l: "Security", c: "text-blue-400 bg-blue-500/15 ring-blue-500/30" },
          { icon: Rocket, v: projects, l: "Projects", c: "text-emerald-400 bg-emerald-500/15 ring-emerald-500/30" },
          { icon: Cloud, v: GB(storage), l: "Storage", c: "text-purple-400 bg-purple-500/15 ring-purple-500/30" },
        ].map((k) => (
          <div key={k.l} className="rounded-lg border border-line bg-surface-2/60 p-2">
            <span className={cn("flex h-5 w-5 items-center justify-center rounded-md ring-1", k.c)}><k.icon className="h-3 w-3" /></span>
            <p className="mt-1.5 truncate text-[11px] font-bold text-white">{k.v}</p>
            <p className="truncate text-[8px] text-muted">{k.l}</p>
          </div>
        ))}
      </div>
      {/* chart + quick actions */}
      <div className="mt-3 grid grid-cols-[1.6fr_1fr] gap-2 px-3 pb-3">
        <div className="rounded-lg border border-line bg-surface-2/40 p-2.5">
          <p className="text-[9px] font-bold text-white">Analytics Overview</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-1.5 h-14 w-full" preserveAspectRatio="none" aria-hidden>
            <path d={`${line} L${W},${H} L0,${H} Z`} fill="#f20d18" opacity="0.12" />
            <path d={line} fill="none" stroke="#f20d18" strokeWidth="2" />
            {coords.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r="2" fill="#f20d18" />)}
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-surface-2/40 p-2">
          {["Add User", "Project", "Reports", "Settings"].map((l) => (
            <span key={l} className="flex items-center justify-center rounded-md border border-line bg-surface px-1 text-center text-[7px] font-semibold text-muted">{l}</span>
          ))}
        </div>
      </div>
      {/* top projects */}
      <div className="border-t border-line px-3 py-2.5">
        {top.map((p) => (
          <div key={p.id} className="mb-1.5 last:mb-0">
            <div className="flex items-center justify-between text-[9px]">
              <span className="truncate font-semibold text-white">{p.name}</span>
              <span className="text-muted">{p.progress}%</span>
            </div>
            <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-brand" style={{ width: `${p.progress}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */

export default function Landing() {
  const { db } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => { setMenuOpen(false); }, []);

  const uptime = db ? Math.round((db.uptime.reduce((a, b) => a + b, 0) / db.uptime.length) * 100) / 100 : 99.9;
  const userCount = db?.users.length ?? 0;
  const projectCount = db?.projects.length ?? 0;

  const FEATURES = [
    { icon: Zap, title: "Enterprise Security", desc: "Your data stays protected with role-based access, account controls and continuous monitoring.", tone: "text-brand-strong bg-brand/15 ring-brand/30" },
    { icon: Cloud, title: "Scalable Cloud", desc: "Grow without limits with flexible infrastructure and generous storage for every project.", tone: "text-blue-400 bg-blue-500/10 ring-blue-500/25" },
    { icon: BarChart3, title: "Advanced Analytics", desc: "Turn data into actionable insights with growth, performance and usage analytics.", tone: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/25" },
    { icon: Headphones, title: "24/7 Support", desc: "Get help whenever you need it — documentation, FAQ and a direct line to the team.", tone: "text-purple-400 bg-purple-500/10 ring-purple-500/25" },
  ];

  const SOLUTIONS = [
    { icon: Users, title: "User Management", desc: "Onboard teammates in seconds, assign roles and keep every account healthy with search, filters and status controls.", points: ["Role-based access (Admin / Member / Viewer)", "Instant search and filters", "Activate or suspend accounts"] },
    { icon: FolderKanban, title: "Project Tracking", desc: "Create projects, assign owners and track completion with automatic progress and status handling.", points: ["Progress from real task counts", "Auto-complete at 100%", "Tags, owners and due dates"] },
    { icon: BarChart3, title: "Analytics & Reports", desc: "Understand growth, storage and performance with date-filtered charts and one-click CSV export.", points: ["7D / 30D / 90D / 1Y views", "Growth and storage trends", "Exportable summaries"] },
    { icon: Lock, title: "Security & Roles", desc: "Role-gated pages, password management and security rate monitoring built into every screen.", points: ["Protected routes per role", "Password change flows", "Security rate tracking"] },
  ];

  const FAQ = [
    { q: "What is G∞ Solutions?", a: "A unified workspace to manage users, projects, analytics and security — with a premium dark interface built for speed and clarity." },
    { q: "Do I need an account to try it?", a: "You can explore instantly with the demo account shown on the sign-in page. Full accounts are created by the workspace administrator." },
    { q: "How is my data handled?", a: "This build stores workspace data in your browser — nothing leaves your device. A hosted database backend is on the roadmap." },
    { q: "Can I change the accent colour?", a: "Yes. Settings → Appearance lets you switch between Vivid Red, Rose and Orange — the whole interface follows instantly." },
    { q: "Is there a paid plan?", a: "The current workspace is free. Pro and Enterprise plans are planned — contact us for early access." },
  ];

  function sendContact(e: React.FormEvent) {
    e.preventDefault();
    if (contact.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) || contact.message.trim().length < 10) {
      toast("error", "Please fill in your name, a valid email and a message (10+ characters).");
      return;
    }
    setSending(true);
    const subject = encodeURIComponent("G∞ Solutions enquiry from " + contact.name.trim());
    const body = encodeURIComponent(contact.message.trim() + "\n\n— " + contact.name.trim() + " (" + contact.email.trim() + ")");
    window.location.href = `mailto:hello@goosolutions.io?subject=${subject}&body=${body}`;
    setTimeout(() => { setSending(false); toast("success", "Opening your email client with the message pre-filled."); }, 500);
  }

  return (
    <div id="home" className="min-h-screen overflow-x-clip">
      {/* ================= NAV ================= */}
      <header className="sticky top-0 z-50 border-b border-line/60 bg-[#080a10]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/goo-mark.png" alt="G∞ Solutions" className="h-8 w-auto drop-shadow-[0_0_12px_rgba(242,13,24,0.55)]" />
            <span className="font-display text-lg font-bold tracking-tight text-white">G∞ Solutions</span>
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Landing navigation">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium text-muted transition-colors hover:text-white">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/login" className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-white transition-all hover:border-brand/50 hover:bg-surface-2">Sign In</Link>
            <Link to="/register" className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <button onClick={() => setMenuOpen((s) => !s)} aria-label="Toggle menu" aria-expanded={menuOpen} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-line bg-[#080a10] px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-white">
                  {l.label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-xl border border-line bg-surface px-4 py-2.5 text-center text-sm font-semibold text-white">Sign In</Link>
                <Link to="/register" className="rounded-xl bg-brand px-4 py-2.5 text-center text-sm font-bold text-white">Get Started</Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(900px 500px at 78% 20%, rgba(242,13,24,0.16), transparent 60%), radial-gradient(700px 420px at 8% 90%, rgba(242,13,24,0.10), transparent 60%)",
        }} />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(900px_600px_at_70%_30%,black,transparent)]" />
        <RedGlobe className="absolute -right-40 top-10 hidden h-[560px] w-[560px] opacity-40 lg:block [mask-image:radial-gradient(circle_at_center,black_40%,transparent_70%)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-16 lg:grid-cols-2 lg:px-6 lg:pb-28 lg:pt-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-4 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-brand-strong" />
              Innovative Technology. Real Impact.
            </span>
            <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.05] tracking-tight text-white sm:text-[56px] lg:text-[64px]">
              Build a <span className="text-brand-strong text-glow">Smarter</span><br />Digital Future
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              G∞ Solutions empowers you with secure, scalable and intelligent solutions to grow faster, work smarter and achieve more.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="inline-flex items-center gap-2.5 rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-white transition-all hover:border-brand/40 hover:bg-surface-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                  <Play className="h-3 w-3 fill-current" />
                </span>
                Explore Features
              </a>
            </div>
          </div>
          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="absolute -inset-8 rounded-[32px] bg-brand/10 blur-3xl" aria-hidden />
            <div className="relative rotate-0 transition-transform duration-500 hover:rotate-0 lg:-rotate-1">
              <DashboardPreview />
            </div>
          </div>
        </div>
      </section>

      {/* ================= TRUST STRIP ================= */}
      <section className="border-y border-line/60 bg-surface/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-6 lg:justify-between lg:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Trusted by<br className="hidden sm:block" /> leading organizations</p>
          {["Fintech", "Healthcare", "E-commerce", "Education", "SaaS", "Logistics"].map((s) => (
            <span key={s} className="font-display text-base font-bold tracking-wide text-muted/70 transition-colors hover:text-muted">{s}</span>
          ))}
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card group relative p-6 transition-all hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_20px_50px_-20px_rgba(242,13,24,0.35)] animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <span className={cn("flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition-transform group-hover:scale-110", f.tone)}>
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.desc}</p>
              <Link to="/register" aria-label={"Get started with " + f.title}
                className="mt-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-all group-hover:border-brand/40 group-hover:bg-brand/10 group-hover:text-brand-strong">
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section id="about" className="relative scroll-mt-20 overflow-hidden border-y border-line/60 bg-surface/30 py-20">
        <div className="pointer-events-none absolute -left-32 top-1/2 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-brand/10 blur-[110px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-[0.9fr_1.4fr] lg:px-6">
          <div className="relative mx-auto animate-fade-up">
            <div className="absolute inset-0 -m-10 rounded-full border border-brand/15" />
            <div className="absolute inset-0 -m-20 rounded-full border border-brand/8" />
            <OrbEmblem className="h-56 w-56 animate-float-slow sm:h-64 sm:w-64" />
          </div>
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-strong" /> About G∞ Solutions
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Innovate. Secure. <span className="text-brand-strong text-glow">Grow.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              We are a next-generation technology company focused on building secure, scalable and innovative solutions for a smarter digital tomorrow. Our platform brings user management, project tracking, analytics and security into one premium workspace.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {[
                { icon: Users, v: String(userCount), l: "Workspace Users" },
                { icon: ShieldCheck, v: uptime + "%", l: "Uptime" },
                { icon: Rocket, v: String(projectCount), l: "Projects Built" },
                { icon: LifeBuoy, v: "24/7", l: "Support" },
              ].map((s) => (
                <div key={s.l}>
                  <s.icon className="h-5 w-5 text-brand-strong" />
                  <p className="mt-2 font-display text-2xl font-extrabold text-white">{s.v}</p>
                  <p className="text-xs text-muted">{s.l}</p>
                </div>
              ))}
            </div>
            <a href="#solutions" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
              Learn More <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ================= SOLUTIONS ================= */}
      <section id="solutions" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 lg:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Solutions</span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Everything your team needs, <span className="text-brand-strong">in one place</span></h2>
          <p className="mt-3 text-base text-muted">Purpose-built modules that work together from day one.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {SOLUTIONS.map((s, i) => (
            <div key={s.title} className="card group p-6 transition-all hover:border-brand/35 animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/12 text-brand-strong ring-1 ring-brand/30">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-white">{s.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.desc}</p>
              <ul className="mt-4 space-y-2">
                {s.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-muted">
                    <Check className="h-3.5 w-3.5 shrink-0 text-brand-strong" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ================= PRICING ================= */}
      <section id="pricing" className="scroll-mt-20 border-y border-line/60 bg-surface/30 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Pricing</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Simple, honest pricing</h2>
            <p className="mt-3 text-base text-muted">Start free today. Paid plans are coming soon.</p>
          </div>
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-3">
            {[
              { name: "Free", price: "$0", period: "forever", desc: "The full workspace as it exists today.", cta: "Get Started", to: "/register", highlight: true, features: ["All current modules", "Unlimited demo resets", "Dark premium interface", "Community support"] },
              { name: "Pro", price: "TBA", period: "coming soon", desc: "Advanced features for growing teams.", cta: "Contact Us", to: "#contact", highlight: false, features: ["Priority support", "Custom accents & branding", "Extended analytics", "Early access features"] },
              { name: "Enterprise", price: "Custom", period: "coming soon", desc: "For organizations with bespoke needs.", cta: "Contact Us", to: "#contact", highlight: false, features: ["Dedicated infrastructure", "SSO & advanced security", "Custom integrations", "SLA-backed support"] },
            ].map((p) => (
              <div key={p.name} className={cn(
                "card relative flex flex-col p-6",
                p.highlight && "border-brand/40 shadow-[0_0_50px_-18px_rgba(242,13,24,0.5)]",
              )}>
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white glow-red-sm">Popular</span>
                )}
                <h3 className="font-display text-lg font-bold text-white">{p.name}</h3>
                <p className="mt-2"><span className="font-display text-3xl font-extrabold text-white">{p.price}</span> <span className="text-xs text-muted">/ {p.period}</span></p>
                <p className="mt-2 text-sm text-muted">{p.desc}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted">
                      <Check className="h-3.5 w-3.5 text-brand-strong" /> {f}
                    </li>
                  ))}
                </ul>
                {p.to.startsWith("/") ? (
                  <Link to={p.to} className={cn(
                    "mt-6 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98]",
                    p.highlight ? "bg-brand text-white glow-red-sm hover:bg-brand-strong" : "border border-line bg-surface text-white hover:border-brand/40 hover:bg-surface-2",
                  )}>{p.cta} <ArrowRight className="h-4 w-4" /></Link>
                ) : (
                  <a href={p.to} className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-white transition-all hover:border-brand/40 hover:bg-surface-2">
                    {p.cta} <ArrowRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FAQ + CONTACT ================= */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* FAQ */}
          <div id="faq" className="scroll-mt-20">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">FAQ</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">Questions, answered</h2>
            <div className="mt-6 space-y-3">
              {FAQ.map((f, i) => (
                <div key={i} className="card overflow-hidden">
                  <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} aria-expanded={faqOpen === i}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                    <span className="text-sm font-semibold text-foreground">{f.q}</span>
                    <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-300", faqOpen === i && "rotate-180 text-brand-strong")} />
                  </button>
                  <div className={cn("grid transition-all duration-300", faqOpen === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <div className="overflow-hidden">
                      <p className="px-5 pb-4 text-sm leading-relaxed text-muted">{f.a}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div id="contact" className="scroll-mt-20">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/12 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">Contact</span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">Let's talk</h2>
            <p className="mt-2 text-sm text-muted">Tell us about your team and what you're building — we'll get back to you.</p>
            <form onSubmit={sendContact} className="card mt-6 space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="lc-name" className="mb-1.5 block text-sm font-medium text-foreground">Name</label>
                  <input id="lc-name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="Your name" className="w-full rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div>
                  <label htmlFor="lc-email" className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
                  <input id="lc-email" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="you@company.com" className="w-full rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
              </div>
              <div>
                <label htmlFor="lc-msg" className="mb-1.5 block text-sm font-medium text-foreground">Message</label>
                <textarea id="lc-msg" rows={5} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  placeholder="What are you looking to build?" className="w-full resize-none rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <button type="submit" disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.99] disabled:opacity-60">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />} Send Message
              </button>
              <p className="text-center text-xs text-muted">This opens your email client with everything pre-filled — no data is stored.</p>
            </form>
          </div>
        </div>
      </section>

      {/* ================= CTA BANNER ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-20 lg:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-brand/30 bg-[#120407] px-8 py-14 text-center">
          <div className="pointer-events-none absolute inset-0" style={{
            background: "radial-gradient(600px 300px at 50% 120%, rgba(242,13,24,0.35), transparent 65%)",
          }} />
          <RedGlobe className="absolute -left-24 top-1/2 hidden h-72 w-72 -translate-y-1/2 opacity-30 [mask-image:radial-gradient(circle,black_40%,transparent_70%)] lg:block" />
          <RedGlobe className="absolute -right-24 top-1/2 hidden h-72 w-72 -translate-y-1/2 opacity-30 [mask-image:radial-gradient(circle,black_40%,transparent_70%)] lg:block" />
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/goo-mark.png" alt="" className="mx-auto h-14 w-auto drop-shadow-[0_0_28px_rgba(242,13,24,0.7)]" />
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ready to build something <span className="text-brand-strong text-glow">smarter</span>?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base text-muted">Join the G∞ Solutions workspace today — free, fast and secure.</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-brand px-7 py-3 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-7 py-3 text-sm font-semibold text-white transition-all hover:border-brand/40 hover:bg-surface-2">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-line/60 bg-[#06070c]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/goo-mark.png" alt="G∞ Solutions" className="h-8 w-auto" />
              <span className="font-display text-lg font-bold text-white">G∞ Solutions</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">Innovate • Secure • Grow. A premium workspace for users, projects and analytics.</p>
            <div className="mt-4 flex items-center gap-2">
              <a href="mailto:hello@goosolutions.io" aria-label="Email G∞ Solutions"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-all hover:border-brand/40 hover:text-brand-strong">
                <Mail className="h-4 w-4" />
              </a>
              <a href="https://github.com/DevaSaiNandiniMandapalli/goo-solutions" target="_blank" rel="noreferrer" aria-label="G∞ Solutions on GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-all hover:border-brand/40 hover:text-brand-strong">
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Product</p>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.slice(1, 5).map((l) => (
                <li key={l.href}><a href={l.href} className="text-sm text-muted transition-colors hover:text-white">{l.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Company</p>
            <ul className="mt-4 space-y-2.5">
              <li><a href="#about" className="text-sm text-muted transition-colors hover:text-white">About</a></li>
              <li><a href="#contact" className="text-sm text-muted transition-colors hover:text-white">Contact</a></li>
              <li><a href="#faq" className="text-sm text-muted transition-colors hover:text-white">FAQ</a></li>
              <li><a href="mailto:hello@goosolutions.io" className="text-sm text-muted transition-colors hover:text-white">Support</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Workspace</p>
            <ul className="mt-4 space-y-2.5">
              <li><Link to="/login" className="text-sm text-muted transition-colors hover:text-white">Sign In</Link></li>
              <li><Link to="/register" className="text-sm text-muted transition-colors hover:text-white">Get Started</Link></li>
              <li><Link to="/dashboard" className="text-sm text-muted transition-colors hover:text-white">Dashboard</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 lg:px-6">
            <p className="text-xs text-muted">© {new Date().getFullYear()} G∞ Solutions. All rights reserved.</p>
            <p className="flex items-center gap-1.5 text-xs text-muted">
              Built with <Star className="h-3 w-3 fill-brand-strong text-brand-strong" /> by the G∞ team
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}