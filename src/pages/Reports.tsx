import { useMemo, useState } from "react";
import { Download, TrendingUp, Users, FolderKanban, Database, CalendarDays } from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHeader, EmptyState, btnSecondary } from "@/components/ui";
import { GrowthAreaChart, PerformanceBarChart, StatusDonut, LegendDot } from "@/components/charts";
import { toast } from "@/components/toast";
import { GB } from "@/lib/utils";

type Range = "6" | "12";
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const label = (m: string) => MONTH_NAMES[Number(m.slice(5, 7)) - 1] + " " + m.slice(2, 4);

export default function Reports() {
  const { db, user } = useStore();
  const [range, setRange] = useState<Range>("12");

  const data = useMemo(() => {
    if (!db) return null;
    const n = Number(range);
    const growth = db.userGrowth.slice(-n).map((d) => ({ ...d, label: label(d.month) }));
    const storage = db.storageHistory.slice(-n).map((d) => ({ ...d, label: label(d.month) }));

    // project performance: top 6 projects by progress
    const performance = [...db.projects]
      .sort((a, b) => b.progress - a.progress)
      .slice(0, 6)
      .map((p) => ({ label: p.name.length > 14 ? p.name.slice(0, 13) + "…" : p.name, value: p.progress }));

    const status = [
      { label: "Active", value: db.projects.filter((p) => p.status === "Active").length },
      { label: "Completed", value: db.projects.filter((p) => p.status === "Completed").length },
      { label: "Paused", value: db.projects.filter((p) => p.status === "Paused").length },
    ].filter((s) => s.value > 0);

    const growthDelta = growth.length >= 2 ? growth[growth.length - 1].users - growth[0].users : 0;
    const storageDelta = storage.length >= 2 ? storage[storage.length - 1].gb - storage[0].gb : 0;
    const avgProgress = db.projects.length
      ? Math.round(db.projects.reduce((a, p) => a + p.progress, 0) / db.projects.length)
      : 0;

    // activity by type
    const byType = new Map<string, number>();
    for (const a of db.activities) byType.set(a.type, (byType.get(a.type) ?? 0) + 1);
    const activityBreakdown = [...byType.entries()].map(([t, count]) => ({ label: t.charAt(0).toUpperCase() + t.slice(1), value: count }));

    return { growth, storage, performance, status, growthDelta, storageDelta, avgProgress, activityBreakdown };
  }, [db, range]);

  if (!db || !data || !user) return null;

  function exportCsv() {
    if (!db || !data) return;
    const rows = [
      ["G∞ Solutions Report"],
      ["Generated", new Date().toLocaleString()],
      ["Range", range + " months"],
      [],
      ["Users", db.users.length],
      ["Active users", db.users.filter((u) => u.status === "Active").length],
      ["Suspended users", db.users.filter((u) => u.status === "Suspended").length],
      ["Projects", db.projects.length],
      ["Average progress", data?.avgProgress + "%"],
      ["Storage used (GB)", (8 + db.projects.reduce((a, p) => a + (p.status === "Completed" ? 1.2 : 2.6), 0)).toFixed(1)],
      [],
      ["Month", "Users", "Storage GB"],
      ...data.growth.map((g, i) => [g.label, String(g.users), String(data.storage[i]?.gb ?? "")]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "goo-solutions-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("success", "Report downloaded as CSV");
  }

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Growth, performance and usage across your workspace">
        <select value={range} onChange={(e) => setRange(e.target.value as Range)} aria-label="Date range" className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15">
          <option value="6">Last 6 months</option>
          <option value="12">Last 12 months</option>
        </select>
        <button onClick={exportCsv} className={btnSecondary}>
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </PageHeader>

      {/* Summary strip */}
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5 animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/15"><Users className="h-5 w-5" /></span>
            <div>
              <p className="text-xs text-muted">User Growth</p>
              <p className="font-display text-xl font-bold text-foreground">+{data.growthDelta}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">over the last {range} months</p>
        </div>
        <div className="card p-5 animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 ring-1 ring-purple-500/15"><Database className="h-5 w-5" /></span>
            <div>
              <p className="text-xs text-muted">Storage Growth</p>
              <p className="font-display text-xl font-bold text-foreground">+{data.storageDelta.toFixed(1)} GB</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">now at {GB(db.storageHistory[db.storageHistory.length - 1]?.gb ?? 0)} of 50 GB</p>
        </div>
        <div className="card p-5 animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/15"><TrendingUp className="h-5 w-5" /></span>
            <div>
              <p className="text-xs text-muted">Avg Project Progress</p>
              <p className="font-display text-xl font-bold text-foreground">{data.avgProgress}%</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">across {db.projects.length} projects</p>
        </div>
        <div className="card p-5 animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/15"><CalendarDays className="h-5 w-5" /></span>
            <div>
              <p className="text-xs text-muted">Avg Uptime</p>
              <p className="font-display text-xl font-bold text-foreground">{(db.uptime.reduce((a, b) => a + b, 0) / db.uptime.length).toFixed(2)}%</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">over the last 8 weeks</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5 animate-fade-up">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-foreground">User Growth</h2>
            <LegendDot color="#dc2626" label="Users" />
          </div>
          <GrowthAreaChart data={data.growth} dataKey="users" label="Users" />
        </div>

        <div className="card p-5 animate-fade-up">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-foreground">Storage Usage</h2>
            <LegendDot color="#dc2626" label="GB" />
          </div>
          <GrowthAreaChart data={data.storage} dataKey="gb" label="GB" />
        </div>

        <div className="card p-5 animate-fade-up lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-foreground">Project Performance (top 6 by progress)</h2>
          </div>
          {data.performance.length ? (
            <PerformanceBarChart data={data.performance} dataKey="value" label="% complete" />
          ) : (
            <EmptyState icon={FolderKanban} title="No projects yet" message="Create projects to see performance analytics here." />
          )}
        </div>

        <div className="card p-5 animate-fade-up">
          <h2 className="mb-4 font-display text-sm font-bold text-foreground">Project Status Distribution</h2>
          {data.status.length ? (
            <>
              <StatusDonut data={data.status} />
              <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
                {data.status.map((s, i) => (
                  <LegendDot key={s.label} color={["#dc2626", "#f59e0b", "#10b981", "#6366f1"][i]} label={s.label} value={String(s.value)} />
                ))}
              </div>
            </>
          ) : (
            <EmptyState icon={FolderKanban} title="No data" message="Project status will appear here." />
          )}
        </div>

        <div className="card p-5 animate-fade-up">
          <h2 className="mb-4 font-display text-sm font-bold text-foreground">Activity by Type</h2>
          {data.activityBreakdown.length ? (
            <PerformanceBarChart data={data.activityBreakdown} dataKey="value" label="Events" />
          ) : (
            <EmptyState icon={CalendarDays} title="No activity" message="Workspace activity will appear here." />
          )}
        </div>
      </div>
    </div>
  );
}