import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { cn, initials, avatarColor } from "@/lib/utils";

// --- class constants ---
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";
export const btnSecondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:border-brand/40 hover:bg-brand-soft/60 hover:text-brand-strong disabled:opacity-60";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-4 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger/10";
export const inputCls = "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition-colors";
export const labelCls = "block text-sm font-medium text-foreground";

// --- Badge ---
const badgeTones: Record<string, string> = {
  brand: "bg-brand/15 text-brand-strong ring-1 ring-inset ring-brand/30",
  info: "bg-indigo-500/10 text-indigo-400 ring-1 ring-inset ring-indigo-500/25",
  success: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/25",
  warning: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/25",
  danger: "bg-red-500/10 text-red-400 ring-1 ring-inset ring-red-500/25",
  neutral: "bg-surface-2 text-muted ring-1 ring-inset ring-line",
};
export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeTones[tone])}>{children}</span>;
}

export function statusTone(status: string): keyof typeof badgeTones {
  switch (status) {
    case "Active": case "Completed": return "success";
    case "Paused": case "Viewer": return "warning";
    case "Suspended": return "danger";
    case "Admin": return "brand";
    case "Member": return "info";
    default: return "neutral";
  }
}

// --- Avatar ---
export function Avatar({ name, id, size = "md" }: { name: string; id: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "h-8 w-8 text-[11px]", md: "h-10 w-10 text-xs", lg: "h-14 w-14 text-base" };
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full font-bold text-white ring-2 ring-white/10", sizes[size])} style={{ background: avatarColor(id + name) }}>
      {initials(name)}
    </span>
  );
}

// --- Empty state ---
export function EmptyState({ icon: Icon, title, message, children }: {
  icon: React.ComponentType<{ className?: string }>; title: string; message: string; children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2 text-muted ring-1 ring-line">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

// --- Spinner ---
export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

// --- Modal ---
export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title}
        className={cn("relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 shadow-2xl animate-fade-up sm:rounded-2xl", wide ? "sm:max-w-2xl" : "sm:max-w-md")}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
          <button onClick={onClose} aria-label="Close dialog" className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// --- Confirm dialog ---
export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", onConfirm, onClose }: {
  open: boolean; title: string; message: string; confirmLabel?: string;
  onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={btnSecondary}>Cancel</button>
        <button type="button" onClick={() => { onConfirm(); onClose(); }} className={btnDanger}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

// --- Page header ---
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground lg:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

// --- Linked stat card ---
export function StatLink({ label, value, icon: Icon, href, tone = "brand" }: {
  label: string; value: string | number; icon: React.ComponentType<{ className?: string }>; href?: string; tone?: keyof typeof badgeTones;
}) {
  const body = (
    <div className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/40">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-105", badgeTones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
  return href ? <Link to={href} className="block">{body}</Link> : body;
}