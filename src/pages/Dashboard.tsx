import { Link } from "react-router-dom";
import { useMemo } from "react";
import {
  Users, FolderKanban, ShieldCheck, Database, TrendingUp, ArrowRight, UserPlus,
  Plus, Activity, Server, Zap, BarChart3, FolderOpen,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHeader, Badge, statusTone, EmptyState } from "@/components/ui";
import { GrowthAreaChart, MiniSpark, LegendDot } from "@/components/charts";
import { cn, initials, avatarColor, timeAgo, GB, formatDate } from "@/lib/utils";

const DONUT_COLORS = ["#dc2626", "#f59e0b", "#10b981", "#6366f1"];

function WelcomeBanner({ name }: { name: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-strong via-brand to-accent px-6 py-6 text-white shadow-md shadow-brand/20 animate-fade-up sm:px-8">
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-28 -bottom-28 h-56 w-56 rounded-full bg-white/10" />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">Welcome Back, {name.split(" ")[0]}! 👋</h1>
          <p className="mt-1 text-sm text-white/80">Here's what's happening with your workspace today.</p>
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-sm font-bold tracking-wide">Innovate • Secure • Grow</p>
          <p className="mt-0.5 text-xs text-white/75">Together with G∞ Solutions</p>
        </div>
      </div>
    </div>
  );
}

function Sparkline({ points, className }: { points: number[]; className?: string }) {
  const pts = points.length >= 2 ? points : [0, ...points];
  const W = 120, H = 32;
  const min = Math.min(...pts), max = Math.max(...pts);
  const span = max - min || 1;
  const coords = pts.map((p, i) => [(i / (pts.length - 1)) * W, H - 4 - ((p - min) / span) * (H - 8)] as [number, number]);
  const line = coords.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none" aria-hidden>
      <path d={area} fill="currentColor" opacity={0.15} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const toneCls: Record<string, string> = {
  brand: "bg-brand-soft text-brand ring-1 ring-brand/15",
  info: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/15",
  success: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15",
  purple: "bg-purple-50 text-purple-600 ring-1 ring-purple-500/15",
};

function DashStat({ label, value, delta, icon: Icon, tone, spark, sparkCls, href }: {
  label: string; value: string; delta?: string; icon: React.ComponentType<{ className?: string }>;
  tone: keyof typeof toneCls; spark: number[]; sparkCls: string; href?: string;
}) {
  const body = (
    <div className="card relative overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", toneCls[tone])}>
          <Icon className="h-5 w-5" />
        </span>
        {delta && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600 ring-1 ring-emerald-500/15">
            <TrendingUp className="h-3 w-3" /> {delta}
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="text-xs text-muted">{label}</p>
      <Sparkline points={spark} className={cn("mt-3 h-8 w-full", sparkCls)} />
    </div>
  );
  return href ? <Link to={href} className="block">{body}</Link> : body;
}

export default function Dashboard() {
  const { db, user } = useStore();

  const data = useMemo(() => {
    if (!db) return null;
    const activeUsers = db.users.filter((u) => u.status === "Active").length;
    const suspended = db.users.filter((u) => u.status === "Suspended").length;
    const activeProjects = db.projects.filter((p) => p.status === "Active").length;
    const completed = db.projects.filter((p) => p.status === "Completed").length;
    const storageUsed = Math.min(50, 8 + db.projects.reduce((a, p) => a + (p.status === "Completed" ? 1.2 : 2.6), 0));
    const avgUptime = Math.round((db.uptime.reduce((a, b) => a + b, 0) / db.uptime.length) * 100) / 100;

    const newThisMonth = db.users.filter((u) => u.joinedAt >= new Date().toISOString().slice(0, 7) + "-01").length;
    const topProjects = [...db.projects].sort((a, b) => b.progress - a.progress).slice(0, 5);
    const statusCounts = [
      { label: "Active", value: activeProjects + db.projects.filter((p) => p.status === "Completed").length ? activeProjects : activeProjects },
      { label: "Completed", value: completed },
      { label: "Paused", value: db.projects.filter((p) => p.status === "Paused").length },
    ];

    return {
      activeUsers, suspended, activeProjects, completed, storageUsed, avgUptime, newThisMonth,
      topProjects, statusCounts,
      activeSeries: db.userGrowth.slice(-8),
      storageSeries: db.storageHistory.slice(-8),
      uptimeSeries: db.uptime.map((v, i) => ({ i, v })),
      activities: db.activities.slice(0, 6),
    };
  }, [db]);

  if (!db || !data || !user) return null;

  return (
    <div className="space-y-5">
      <WelcomeBanner name={user.name} />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashStat label="Total Users" value={String(data.activeUsers)} delta={data.newThisMonth > 0 ? `+${data.newThisMonth} this month` : undefined}
          icon={Users} tone="brand" spark={data.activeSeries.map((d) => d.users)} sparkCls="text-brand" href="/users" />
        <DashStat label="Security Score" value={data.suspended === 0 ? "98%" : "92%"}
          icon={ShieldCheck} tone="info" spark={data.uptimeSeries.map((d) => d.v)} sparkCls="text-indigo-500"
          href="/reports" />
        <DashStat label="Active Projects" value={String(data.activeProjects)}
          icon={FolderKanban} tone="success" spark={data.activeSeries.map((d) => d.users)} sparkCls="text-emerald-500" href="/projects" />
        <DashStat label="Storage Used" value={GB(data.storageUsed)}
          icon={Database} tone="purple" spark={data.storageSeries.map((d) => d.gb)} sparkCls="text-purple-500" href="/reports" />
      </div>

      {/* Analytics + quick actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
                <BarChart3 className="h-3.5 w-3.5" />
              </span>
              User Growth & Storage
            </h2>
            <div className="flex items-center gap-4">
              <LegendDot color="#dc2626" label="Users" />
              <LegendDot color="#7c3aed" label="Storage (GB)" />
            </div>
          </div>
          <GrowthAreaChart data={db.userGrowth} dataKey="users" label="Users" />
          <div className="mt-2 border-t border-line pt-4">
            <MiniSpark data={db.storageHistory} dataKey="gb" color="#7c3aed" />
            <p className="text-center text-xs text-muted">Storage trend — {GB(db.storageHistory[0]?.gb ?? 8)} → {GB(db.storageHistory[db.storageHistory.length - 1]?.gb ?? 22)} over 12 months</p>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
              <Zap className="h-3.5 w-3.5" />
            </span>
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/users" className="flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/15"><UserPlus className="h-5 w-5" /></span>
              <span className="text-xs font-semibold text-foreground">Add User</span>
            </Link>
            <Link to="/projects" className="flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-500/15"><Plus className="h-5 w-5" /></span>
              <span className="text-xs font-semibold text-foreground">New Project</span>
            </Link>
            <Link to="/reports" className="flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/15"><BarChart3 className="h-5 w-5" /></span>
              <span className="text-xs font-semibold text-foreground">View Reports</span>
            </Link>
            <Link to="/settings" className="flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-surface p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 ring-1 ring-purple-500/15"><Server className="h-5 w-5" /></span>
              <span className="text-xs font-semibold text-foreground">Settings</span>
            </Link>
          </div>

          {/* Project status donut-like summary */}
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Project Status</p>
            <div className="flex items-center gap-3">
              {data.statusCounts.map((s, i) => (
                <div key={s.label} className="flex-1 rounded-xl border border-line bg-surface-2/50 p-3 text-center">
                  <p className="font-display text-lg font-bold text-foreground">{s.value}</p>
                  <p className="mt-0.5 flex items-center justify-center gap-1 text-[10px] text-muted">
                    <span className="h-2 w-2 rounded-full" style={{ background: DONUT_COLORS[i] }} /> {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activity + top projects + system health */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white"><Activity className="h-3.5 w-3.5" /></span>
              Recent Activity
            </h2>
          </div>
          <ul className="space-y-4">
            {data.activities.map((a) => (
              <li key={a.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[10px] font-bold text-brand ring-1 ring-brand/15">
                  {initials(a.actor || "System")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-foreground">{a.message}</p>
                  <p className="mt-0.5 text-xs text-muted">{a.actor} · {timeAgo(a.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white"><FolderOpen className="h-3.5 w-3.5" /></span>
              Top Projects
            </h2>
            <Link to="/projects" className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline">View All <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <ul className="space-y-4">
            {data.topProjects.map((p) => (
              <li key={p.id}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">{p.name}</p>
                  <span className="shrink-0 text-xs font-bold text-brand">{p.progress}%</span>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  {db.users.find((u) => u.id === p.ownerId)?.name ?? "Unassigned"} · due {formatDate(p.dueDate)}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-gradient-brand" style={{ width: `${p.progress}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white"><Server className="h-3.5 w-3.5" /></span>
              System Health
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600 ring-1 ring-emerald-500/15">
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-emerald-500" /> All Systems Go
            </span>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-surface-2/50 p-4">
              <div className="flex items-center justify-between text-sm">
                <p className="font-medium text-foreground">Uptime (8 weeks)</p>
                <p className="font-bold text-emerald-600">{data.avgUptime}%</p>
              </div>
              <MiniSpark data={data.uptimeSeries} dataKey="v" color="#10b981" />
            </div>
            <div className="rounded-xl border border-line bg-surface-2/50 p-4">
              <div className="flex items-center justify-between text-sm">
                <p className="font-medium text-foreground">Security Threats</p>
                <p className="font-bold text-emerald-600">0</p>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full w-[2%] rounded-full bg-emerald-500" />
              </div>
              <p className="mt-2 text-xs text-muted">Last scan: today — no vulnerabilities detected</p>
            </div>
            <div className="rounded-xl border border-line bg-surface-2/50 p-4">
              <div className="flex items-center justify-between text-sm">
                <p className="font-medium text-foreground">Suspended Accounts</p>
                <p className={cn("font-bold", data.suspended > 0 ? "text-amber-600" : "text-emerald-600")}>{data.suspended}</p>
              </div>
              <p className="mt-1 text-xs text-muted">{data.activeUsers} active · {db.users.length} total users</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}