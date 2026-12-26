import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Home, Users, FolderKanban, BarChart3, TrendingUp, Settings, LifeBuoy, LogOut,
  Menu, X, ChevronDown, Bell, Search, Check, Info, AlertTriangle, ArrowRight, Zap,
} from "lucide-react";
import { cn, initials, avatarColor, timeAgo } from "@/lib/utils";
import { useStore, type SessionUser } from "@/lib/store";
import { Toaster, toast } from "@/components/toast";
import { OrbEmblem } from "@/components/visuals";

interface NavItem { to: string; label: string; icon: React.ComponentType<{ className?: string }>; roles: Array<SessionUser["role"]>; button?: boolean }

const NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: Home, roles: ["Admin", "Member", "Viewer"] },
  { to: "/users", label: "Users", icon: Users, roles: ["Admin"] },
  { to: "/projects", label: "Projects", icon: FolderKanban, roles: ["Admin", "Member", "Viewer"] },
  { to: "/reports", label: "Reports", icon: BarChart3, roles: ["Admin", "Member", "Viewer"] },
  { to: "/reports", label: "Analytics", icon: TrendingUp, roles: ["Admin", "Member", "Viewer"] },
  { to: "/settings", label: "Settings", icon: Settings, roles: ["Admin", "Member", "Viewer"] },
  { to: "__notif__", label: "Notifications", icon: Bell, roles: ["Admin", "Member", "Viewer"] },
  { to: "/help", label: "Help & Support", icon: LifeBuoy, roles: ["Admin", "Member", "Viewer"] },
];

export function AppLayout({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const store = useStore();
  const { db, logout: doLogout } = store;
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [q, setQ] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setDrawer(false); setMenu(false); setNotifOpen(false); setQ(""); }, [location.pathname]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = NAV.filter((n) => n.roles.includes(user.role));
  const notifs = db?.notifications ?? [];
  const unread = notifs.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!db || !query) return { users: [], projects: [] };
    return {
      users: db.users.filter((u) => u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)).slice(0, 4),
      projects: db.projects.filter((p) => p.name.toLowerCase().includes(query)).slice(0, 4),
    };
  }, [db, q]);
  const hasResults = results.users.length > 0 || results.projects.length > 0;

  function logout() {
    doLogout();
    navigate("/login");
  }

  function searchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (results.projects[0]) { navigate("/projects"); setQ(""); }
    else if (results.users[0]) { navigate("/users"); setQ(""); }
  }

  const notifIcon = { info: Info, success: Check, alert: AlertTriangle };
  const notifTone = { info: "bg-indigo-500/10 text-indigo-400", success: "bg-emerald-500/10 text-emerald-400", alert: "bg-amber-500/10 text-amber-400" };

  const notifPanel = (
    <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/60 animate-fade-up">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="font-display text-sm font-bold text-foreground">Notifications</p>
        {unread > 0 && (
          <button onClick={() => store.markAllNotifsRead()} className="text-xs font-semibold text-brand-strong hover:underline">Mark all read</button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto">
        {notifs.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">You're all caught up.</p>}
        {notifs.slice(0, 8).map((n) => {
          const Icon = notifIcon[n.kind];
          return (
            <button key={n.id} onClick={() => store.markNotifRead(n.id)}
              className={cn("flex w-full items-start gap-3 border-b border-line/60 px-4 py-3 text-left transition-colors last:border-0 hover:bg-surface-2/60", !n.read && "bg-brand/5")}>
              <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", notifTone[n.kind])}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">{n.title}</span>
                <span className="block text-xs leading-snug text-muted">{n.message}</span>
                <span className="mt-0.5 block text-[10px] text-muted">{timeAgo(n.at)}</span>
              </span>
              {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-strong glow-red-sm" />}
            </button>
          );
        })}
      </div>
    </div>
  );

  const bell = (
    <div className="relative" ref={notifRef}>
      <button onClick={() => setNotifOpen((s) => !s)} aria-label="Notifications" aria-expanded={notifOpen}
        className="relative rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white glow-red-sm">{unread}</span>
        )}
      </button>
      {notifOpen && notifPanel}
    </div>
  );

  const profile = (
    <div className="relative" ref={menuRef}>
      <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}
        className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2 transition-colors hover:bg-surface-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-brand/40" style={{ background: avatarColor(user.id + user.name) }}>
          {initials(user.name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-bold leading-tight text-foreground">{user.name.split(" ")[0]}</span>
          <span className="block text-[10px] leading-tight text-muted">{user.role === "Admin" ? "Administrator" : user.role}</span>
        </span>
        <ChevronDown className="h-4 w-4 text-muted" />
      </button>
      {menu && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-2xl shadow-black/60 animate-fade-up">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: avatarColor(user.id + user.name) }}>
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-line" />
          <button onClick={() => { setMenu(false); navigate("/settings"); }} role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-2">
            <Settings className="h-4 w-4 text-muted" /> Account Settings
          </button>
          <button onClick={() => { setMenu(false); navigate("/help"); }} role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-2">
            <LifeBuoy className="h-4 w-4 text-muted" /> Help & Support
          </button>
          <div className="my-1 h-px bg-line" />
          <button onClick={logout} role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/10">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );

  const search = (
    <div className="relative hidden w-full max-w-sm md:block">
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <form onSubmit={searchSubmit}>
        <input
          id="global-search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search anything...  (Ctrl + K)" aria-label="Search users and projects"
          className="w-full rounded-xl border border-line bg-surface-2/80 py-2.5 pl-11 pr-3 text-sm text-foreground placeholder:text-muted/70 focus:border-brand/60 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20 transition-colors"
        />
      </form>
      {q.trim() && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/60 animate-fade-up">
          {!hasResults ? (
            <p className="px-4 py-3 text-sm text-muted">No matches for “{q}”</p>
          ) : (
            <>
              {results.users.length > 0 && (
                <>
                  <p className="px-4 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted">Users</p>
                  {results.users.map((u) => (
                    <button key={u.id} onClick={() => { navigate("/users"); setQ(""); }} className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2">
                      <Users className="h-4 w-4 text-muted" /> {u.name} <span className="truncate text-xs text-muted">{u.email}</span>
                    </button>
                  ))}
                </>
              )}
              {results.projects.length > 0 && (
                <>
                  <p className="px-4 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted">Projects</p>
                  {results.projects.map((p) => (
                    <button key={p.id} onClick={() => { navigate("/projects"); setQ(""); }} className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2">
                      <FolderKanban className="h-4 w-4 text-muted" /> {p.name}
                    </button>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );

  const upgradeCard = (
    <div className="relative overflow-hidden rounded-2xl border border-brand/25 bg-gradient-to-b from-[#1c070b] to-[#0c0508] p-4 text-center">
      <div className="pointer-events-none absolute -top-10 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-brand/25 blur-2xl" />
      <div className="relative mx-auto h-24 w-24">
        <div className="absolute inset-0 -m-3 rounded-full border border-brand/25" aria-hidden />
        <div className="absolute inset-0 -m-7 rounded-full border border-brand/10" aria-hidden />
        <OrbEmblem className="h-24 w-24 animate-breathe" />
      </div>
      <p className="relative mt-3 font-display text-sm font-bold text-white">Upgrade to Pro</p>
      <p className="relative mt-1 text-[11px] leading-snug text-muted">Unlock advanced features and grow faster.</p>
      <button
        onClick={() => toast("info", "Pro plan is coming soon — this workspace runs on the free plan.")}
        className="relative mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white glow-red-sm transition-all hover:bg-brand-strong active:scale-[0.98]">
        Upgrade Now <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[68px] items-center border-b border-line px-5">
        <Link to="/dashboard" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/goo-mark.png" alt="G∞ Solutions" className="h-10 w-auto drop-shadow-[0_0_14px_rgba(225,29,46,0.6)]" />
          <span>
            <span className="block font-display text-base font-bold leading-none tracking-tight text-white">G∞ Solutions</span>
            <span className="mt-1.5 block text-[8px] font-semibold uppercase tracking-[0.22em] text-muted">Innovate • Secure • Grow</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {nav.map((n) =>
          n.to === "__notif__" ? (
            <button key="notif-nav" onClick={() => setNotifOpen((s) => !s)}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition-all hover:bg-surface-2 hover:text-foreground">
              <Bell className="h-[18px] w-[18px]" /> Notifications
              {unread > 0 && (
                <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand px-1.5 text-[10px] font-bold text-white glow-red-sm">{unread}</span>
              )}
            </button>
          ) : (
            <NavLink key={n.label} to={n.to}
              className={({ isActive }) => cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                isActive && n.label !== "Analytics"
                  ? "bg-gradient-to-r from-brand to-[#9e0a10] font-semibold text-white glow-red-sm"
                  : "text-muted hover:bg-surface-2 hover:text-foreground",
              )}>
              <n.icon className="h-[18px] w-[18px]" />
              {n.label}
            </NavLink>
          )
        )}
      </nav>

      <div className="p-4">{upgradeCard}</div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line bg-[#08080c]/95 backdrop-blur lg:block">{sidebar}</aside>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-line bg-[#08080c] shadow-2xl animate-fade-up">{sidebar}</aside>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-4 top-4 rounded-lg bg-surface-2 p-2 text-foreground shadow-md ring-1 ring-line hover:bg-line">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-line bg-[#08080c]/90 px-4 backdrop-blur lg:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          {search}
          <div className="flex-1" />
          {bell}
          {profile}
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 lg:px-6 lg:py-7">{children}</main>
      </div>

      <Toaster />
    </div>
  );
}