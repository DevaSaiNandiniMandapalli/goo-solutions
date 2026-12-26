import { useMemo, useState, useEffect } from "react";
import {
  Users, ShieldCheck, Rocket, Database, TrendingUp, ArrowRight, UserPlus, FolderPlus,
  BarChart3, Settings, Clock, Trophy, Zap, Star, MoreHorizontal, Activity, FolderKanban,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useStore } from "@/lib/store";
import { RedGlobe, OrbEmblem } from "@/components/visuals";
import { cn, initials, avatarColor, timeAgo, GB } from "@/lib/utils";

/* ---------- animation helpers ---------- */

function useCountUp(target: number, duration = 1000) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

/* ---------- pieces ---------- */

function Sparkline({ points, className, delay = 0 }: { points: number[]; className?: string; delay?: number }) {
  const pts = points.length >= 2 ? points : [0, ...points];
  const W = 120, H = 34;
  const min = Math.min(...pts), max = Math.max(...pts);
  const span = max - min || 1;
  const coords = pts.map((p, i) => [(i / (pts.length - 1)) * W, H - 3 - ((p - min) / span) * (H - 6)] as [number, number]);
  const line = coords.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none" aria-hidden>
      <path d={area} fill="currentColor" opacity={0.14} className="animate-fade-in" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} className="animate-draw" style={{ animationDelay: `${delay}ms` }} />
    </svg>
  );
}

const statTones: Record<string, { chip: string; spark: string }> = {
  brand: { chip: "bg-brand/15 text-brand-strong ring-1 ring-brand/30 shadow-[0_0_26px_-6px_rgba(242,13,24,0.8)]", spark: "text-brand-strong" },
  blue: { chip: "bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/30 shadow-[0_0_26px_-6px_rgba(59,130,246,0.8)]", spark: "text-blue-400" },
  green: { chip: "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 shadow-[0_0_26px_-6px_rgba(16,185,129,0.8)]", spark: "text-emerald-400" },
  purple: { chip: "bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/30 shadow-[0_0_26px_-6px_rgba(168,85,247,0.8)]", spark: "text-purple-400" },
};

function KpiCard({ label, value, format, delta, icon: Icon, tone, spark, delay = 0 }: {
  label: string; value: number; format: (n: number) => string; delta?: string;
  icon: React.ComponentType<{ className?: string }>; tone: keyof typeof statTones; spark: number[]; delay?: number;
}) {
  const t = statTones[tone];
  const shown = useCountUp(value, 1100);
  return (
    <div className="card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-brand/8 blur-2xl transition-opacity group-hover:opacity-100" />
      <div className="flex items-center gap-4">
        <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110", t.chip)}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[22px] font-bold leading-tight tracking-tight text-white tabular-nums">{format(shown)}</p>
          <p className="truncate text-xs text-muted">{label}</p>
        </div>
        {delta !== undefined && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11px] font-bold text-emerald-400 ring-1 ring-emerald-500/25 animate-fade-in" style={{ animationDelay: `${delay + 600}ms` }}>
            <TrendingUp className="h-3 w-3" /> {delta}
          </span>
        )}
      </div>
      <Sparkline points={spark} className={cn("mt-3 h-9 w-full", t.spark)} delay={delay + 200} />
    </div>
  );
}

const RANGES = ["7D", "30D", "90D", "1Y"] as const;
type Range = (typeof RANGES)[number];

function tooltipCls() {
  return {
    borderRadius: 12,
    border: "1px solid #232c3d",
    background: "#111722",
    fontSize: 12,
    color: "#f2f4f8",
    boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
  };
}

/* ---------- dashboard ---------- */

export default function Dashboard() {
  const { db, user } = useStore();
  const [range, setRange] = useState<Range>("7D");

  const data = useMemo(() => {
    if (!db) return null;
    const activeUsers = db.users.filter((u) => u.status === "Active").length;
    const activeProjects = db.projects.filter((p) => p.status === "Active").length;
    const storageUsed = Math.min(50, 8 + db.projects.reduce((a, p) => a + (p.status === "Completed" ? 1.2 : 2.6), 0));
    const uptimeAvg = Math.round((db.uptime.reduce((a, b) => a + b, 0) / db.uptime.length) * 100) / 100;

    const g = db.userGrowth;
    const usersDelta = g.length >= 2 && g[g.length - 2].users > 0
      ? Math.round(((g[g.length - 1].users - g[g.length - 2].users) / g[g.length - 2].users) * 1000) / 10 : undefined;
    const sh = db.storageHistory;
    const storageDelta = sh.length >= 2 && sh[sh.length - 2].gb > 0
      ? Math.round(((sh[sh.length - 1].gb - sh[sh.length - 2].gb) / sh[sh.length - 2].gb) * 1000) / 10 : undefined;
    const securityDelta = Math.round((uptimeAvg - db.uptime[0]) * 100) / 10;

    const monthKey = (d: string) => d.slice(0, 7);
    const months: string[] = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      months.push(new Date(now.getFullYear(), now.getMonth() - i, 1).toISOString().slice(0, 7));
    }
    const byMonth = new Map<string, number>();
    for (const p of db.projects) byMonth.set(monthKey(p.createdAt), (byMonth.get(monthKey(p.createdAt)) ?? 0) + 1);
    let cum = 0;
    const projSpark: number[] = [];
    for (const m of months) { cum += byMonth.get(m) ?? 0; projSpark.push(cum); }
    const projThisMonth = byMonth.get(months[months.length - 1]) ?? 0;
    const projPrev = byMonth.get(months[months.length - 2]) ?? 0;
    const projectsDelta = projPrev > 0 ? Math.round(((projThisMonth - projPrev) / projPrev) * 1000) / 10 : undefined;

    const wave = (i: number) => Math.sin(i * 1.9) * 0.13 + Math.sin(i * 0.63) * 0.09;
    const series7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() - (6 - i) * 86400000);
      return { label: d.toLocaleDateString("en-US", { weekday: "short" }), value: Math.max(1, Math.round(activeUsers * (1 + wave(i)))) };
    });
    const series30 = Array.from({ length: 10 }, (_, i) => {
      const d = new Date(now.getTime() - (27 - i * 3) * 86400000);
      return { label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), value: Math.max(1, Math.round(activeUsers * (1 + wave(i * 1.3)))) };
    });
    const series90 = Array.from({ length: 12 }, (_, i) => {
      const end = new Date(now.getTime() - (11 - i) * 7 * 86400000).toISOString().slice(0, 10);
      return { label: "W" + (i + 1), value: Math.max(1, db.users.filter((u) => u.joinedAt <= end).length) };
    });
    const series1y = db.userGrowth.map((gp) => ({
      label: new Date(gp.month + "-01T00:00:00").toLocaleDateString("en-US", { month: "short" }),
      value: gp.users,
    }));
    const series = range === "7D" ? series7 : range === "30D" ? series30 : range === "90D" ? series90 : series1y;

    const topProjects = [...db.projects].sort((a, b) => b.progress - a.progress).slice(0, 3);
    const activities = db.activities.slice(0, 5);

    return {
      activeUsers, activeProjects, storageUsed, uptimeAvg, usersDelta, storageDelta, securityDelta,
      projectsDelta, projSpark, series, topProjects, activities,
      usersSpark: db.userGrowth.map((gp) => gp.users),
      storageSpark: db.storageHistory.map((s) => s.gb),
    };
  }, [db, range]);

  if (!db || !data || !user) return null;

  return (
    <div className="space-y-5">
      {/* ---------- Welcome banner ---------- */}
      <section className="relative overflow-hidden rounded-2xl border border-brand/25 bg-[#0c0507] px-6 py-7 sm:px-8 animate-fade-up">
        <div className="pointer-events-none absolute inset-0" style={{
          background: "radial-gradient(720px 260px at 85% 55%, rgba(242,13,24,0.30), transparent 62%), radial-gradient(520px 220px at 12% -30%, rgba(242,13,24,0.20), transparent 60%)",
        }} />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(600px_300px_at_80%_50%,black,transparent)]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-40 w-[80%] rounded-[100%] border-t-2 border-brand/40 blur-[6px]" aria-hidden />
        <RedGlobe className="absolute -right-4 top-1/2 hidden h-[190%] w-auto -translate-y-1/2 opacity-90 animate-breathe sm:block [mask-image:linear-gradient(to_left,black_55%,transparent_96%)]" />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand/15 px-3.5 py-1.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-brand-strong" />
            Welcome to G∞ Solutions
          </span>
          <h1 className="mt-4 font-display text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-[32px]">
            Welcome Back, <span className="text-brand-strong text-glow">{user.name.split(" ")[0]}</span>! 👋
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-[15px]">Innovate, Secure and Grow with G∞ Solutions</p>
          <button
            onClick={() => document.getElementById("analytics-overview")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white glow-red-sm transition-all hover:bg-brand-strong hover:shadow-[0_0_34px_-6px_rgba(242,13,24,0.75)] active:scale-[0.98]">
            Explore Dashboard <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>

      {/* ---------- KPI cards ---------- */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Users" value={data.activeUsers} format={(n) => String(Math.round(n))} delta={data.usersDelta !== undefined ? `↑ ${data.usersDelta}%` : undefined}
          icon={Users} tone="brand" spark={data.usersSpark} delay={80} />
        <KpiCard label="Security Rate" value={data.uptimeAvg} format={(n) => n.toFixed(2) + "%"} delta={data.securityDelta !== 0 ? `↑ ${Math.abs(data.securityDelta)}%` : undefined}
          icon={ShieldCheck} tone="blue" spark={db.uptime} delay={170} />
        <KpiCard label="Active Projects" value={data.activeProjects} format={(n) => String(Math.round(n))} delta={data.projectsDelta !== undefined ? `↑ ${data.projectsDelta}%` : undefined}
          icon={Rocket} tone="green" spark={data.projSpark} delay={260} />
        <KpiCard label="Storage Used" value={data.storageUsed} format={(n) => GB(n)} delta={data.storageDelta !== undefined ? `↑ ${data.storageDelta}%` : undefined}
          icon={Database} tone="purple" spark={data.storageSpark} delay={350} />
      </div>

      {/* ---------- Analytics + Quick Actions ---------- */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div id="analytics-overview" className="card scroll-mt-24 p-5 animate-fade-up lg:col-span-2" style={{ animationDelay: "200ms" }}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                <BarChart3 className="h-4 w-4" />
              </span>
              Analytics Overview
            </h2>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-2/70 p-1">
              {RANGES.map((r) => (
                <button key={r} onClick={() => setRange(r)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-300",
                    range === r ? "bg-brand text-white glow-red-sm" : "text-muted hover:text-foreground",
                  )}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data.series} margin={{ top: 10, right: 10, bottom: 0, left: -14 }}>
              <defs>
                <linearGradient id="analyticsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f20d18" stopOpacity={0.30} />
                  <stop offset="100%" stopColor="#f20d18" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#232c3d" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#8b93a7" }} interval="preserveStartEnd" minTickGap={24} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#8b93a7" }} allowDecimals={false}
                tickFormatter={(v: number) => (v >= 1000 ? v / 1000 + "k" : String(v))} />
              <Tooltip contentStyle={tooltipCls()} formatter={(v) => [v, "Active users"]} />
              <Area type="monotone" dataKey="value" stroke="#f20d18" strokeWidth={2.5} animationDuration={1200}
                dot={{ r: 3, fill: "#f20d18", strokeWidth: 0 }} activeDot={{ r: 5, fill: "#ff4d55", stroke: "#f20d18", strokeWidth: 2 }}
                fill="url(#analyticsFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 animate-fade-up" style={{ animationDelay: "280ms" }}>
          <h2 className="mb-4 flex items-center gap-2.5 font-display text-base font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
              <Zap className="h-4 w-4" />
            </span>
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: "/users", label: "Add User", icon: UserPlus, hide: user.role !== "Admin" },
              { to: "/projects", label: "New Project", icon: FolderPlus, hide: false },
              { to: "/reports", label: "View Reports", icon: BarChart3, hide: false },
              { to: "/settings", label: "Settings", icon: Settings, hide: false },
            ].filter((a) => !a.hide).map((a, i) => (
              <Link key={a.label} to={a.to}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-xl border border-line bg-surface-2/50 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_0_28px_-10px_rgba(242,13,24,0.6)] animate-fade-up"
                style={{ animationDelay: `${360 + i * 80}ms` }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand-strong ring-1 ring-brand/30 transition-transform duration-300 group-hover:scale-110">
                  <a.icon className="h-5 w-5" />
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-foreground">
                  {a.label} <ArrowRight className="h-3 w-3 text-brand-strong transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Activity + Top Projects + Promo ---------- */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 animate-fade-up" style={{ animationDelay: "360ms" }}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                <Clock className="h-4 w-4" />
              </span>
              Recent Activity
            </h2>
            <Link to="/reports" className="flex items-center gap-1 text-xs font-semibold text-brand-strong hover:underline">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-4">
            {data.activities.map((a, i) => {
              const t = a.type;
              const M = t === "user" ? UserPlus : t === "project" ? FolderKanban : t === "security" ? ShieldCheck : t === "settings" ? Settings : Activity;
              const tone = t === "user" ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25"
                : t === "project" ? "bg-blue-500/10 text-blue-400 ring-blue-500/25"
                : t === "security" ? "bg-indigo-500/10 text-indigo-400 ring-indigo-500/25"
                : t === "settings" ? "bg-amber-500/10 text-amber-400 ring-amber-500/25"
                : "bg-surface-2 text-muted ring-line";
              return (
                <li key={a.id} className="flex items-center gap-3 animate-fade-up" style={{ animationDelay: `${420 + i * 80}ms` }}>
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 transition-transform duration-300 hover:scale-110", tone)}>
                    <M className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{a.message}</p>
                    <p className="text-xs text-muted">{a.actor}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(a.at)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card p-5 animate-fade-up" style={{ animationDelay: "440ms" }}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-base font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong ring-1 ring-brand/30">
                <Trophy className="h-4 w-4" />
              </span>
              Top Projects
            </h2>
            <Link to="/projects" className="flex items-center gap-1 text-xs font-semibold text-brand-strong hover:underline">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-5">
            {data.topProjects.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 animate-fade-up" style={{ animationDelay: `${500 + i * 90}ms` }}>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ring-1 ring-white/10 transition-transform duration-300 hover:scale-105"
                  style={{ background: `linear-gradient(135deg, ${avatarColor(p.id + p.name)}, #1a0508)` }}>
                  {initials(p.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">{p.name}</p>
                    <Link to="/projects" aria-label={"Open " + p.name + " in Projects"} className="shrink-0 rounded-md p-1 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
                      <MoreHorizontal className="h-4 w-4" />
                    </Link>
                  </div>
                  <p className="text-xs text-muted">{p.progress}% Complete</p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-brand glow-red-sm animate-grow-x" style={{ width: `${p.progress}%`, animationDelay: `${650 + i * 150}ms` }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-brand/25 bg-[#120407] p-6 animate-fade-up" style={{ animationDelay: "520ms" }}>
          <div className="pointer-events-none absolute inset-0" style={{
            background: "radial-gradient(400px 220px at 80% 30%, rgba(242,13,24,0.28), transparent 62%), radial-gradient(300px 200px at 10% 110%, rgba(242,13,24,0.16), transparent 60%)",
          }} />
          <OrbEmblem className="absolute -right-3 top-1/2 h-44 w-44 -translate-y-1/2 animate-float-slow opacity-95" />
          <div className="relative max-w-[240px]">
            <h3 className="font-display text-[22px] font-extrabold leading-snug text-white">
              Build <span className="text-brand-strong text-glow">a Smarter</span><br />Digital Future
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              With G∞ Solutions, turn your ideas into reality.
            </p>
            <Link to="/projects" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
              Get Started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <div className="mt-6 flex items-center gap-4 text-[11px] font-semibold text-muted">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Secure</span>
              <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-amber-400" /> Fast</span>
              <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-brand-strong" /> Reliable</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}