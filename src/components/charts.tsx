import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";

const BRAND = "var(--brand)";
const ACCENT = "var(--accent)";
const LINE = "var(--line)";
const MUTED = "var(--fg-muted)";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid " + LINE,
  background: "var(--surface)",
  fontSize: 12,
  color: "var(--fg)",
  boxShadow: "0 8px 24px rgba(16,24,40,0.12)",
};

export function GrowthAreaChart({ data, dataKey = "users", label = "Users" }: {
  data: Array<Record<string, unknown>>; dataKey?: string; label?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BRAND} stopOpacity={0.28} />
            <stop offset="100%" stopColor={BRAND} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={LINE} vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: MUTED }} tickFormatter={(m: string) => m.slice(5) + "/" + m.slice(2, 4)} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: MUTED }} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, label]} />
        <Area type="monotone" dataKey={dataKey} stroke={BRAND} strokeWidth={2.5} fill="url(#growthFill)" dot={{ r: 3, fill: BRAND, strokeWidth: 0 }} activeDot={{ r: 5 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PerformanceBarChart({ data, dataKey = "value", label = "Value" }: {
  data: Array<Record<string, unknown>>; dataKey?: string; label?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={LINE} vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: MUTED }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: MUTED }} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, label]} cursor={{ fill: "rgba(220,38,38,0.06)" }} />
        <Bar dataKey={dataKey} fill={BRAND} radius={[6, 6, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const DONUT_COLORS = ["#dc2626", "#f59e0b", "#10b981", "#6366f1"];

export function StatusDonut({ data }: { data: Array<{ label: string; value: number }> }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius={64} outerRadius={92} paddingAngle={3} strokeWidth={0}>
            {data.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="font-display text-2xl font-bold text-foreground">{total}</p>
        <p className="text-xs text-muted">total</p>
      </div>
    </div>
  );
}

export function MiniSpark({ data, dataKey, color = "var(--brand)" }: {
  data: Array<Record<string, unknown>>; dataKey: string; color?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={44}>
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={"spark-" + dataKey} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#spark-${dataKey})`} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LegendDot({ color, label, value }: { color: string; label: string; value?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} /> {label}
      {value && <span className="font-semibold text-foreground">{value}</span>}
    </span>
  );
}

export { ACCENT };