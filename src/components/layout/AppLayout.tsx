import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, FolderKanban, BarChart3, Settings, LifeBuoy, LogOut,
  Menu, X, ChevronDown, Bell, Search, LogIn, Database, Check, Info, AlertTriangle,
} from "lucide-react";
import { cn, initials, avatarColor, timeAgo } from "@/lib/utils";
import { useStore, type SessionUser } from "@/lib/store";
import { Toaster, toast } from "@/components/toast";

interface NavItem { to: string; label: string; icon: React.ComponentType<{ className?: string }>; roles: Array<SessionUser["role"]>; end?: boolean }

const NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["Admin", "Member", "Viewer"] },
  { to: "/users", label: "Users", icon: Users, roles: ["Admin"] },
  { to: "/projects", label: "Projects", icon: FolderKanban, roles: ["Admin", "Member", "Viewer"] },
  { to: "/reports", label: "Reports", icon: BarChart3, roles: ["Admin", "Member", "Viewer"] },
  { to: "/settings", label: "Settings", icon: Settings, roles: ["Admin", "Member", "Viewer"] },
  { to: "/help", label: "Help & Support", icon: LifeBuoy, roles: ["Admin", "Member", "Viewer"] },
];

export function AppLayout({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const store = useStore();
  const { db, logout: doLogout, resetDemoData } = store;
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

  function resetData() {
    if (window.confirm("Reset all data back to the original demo dataset?")) {
      resetDemoData();
      toast("success", "Demo data restored");
    }
  }

  function searchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (results.projects[0]) { navigate("/projects"); setQ(""); }
    else if (results.users[0]) { navigate("/users"); setQ(""); }
  }

  const notifIcon = { info: Info, success: Check, alert: AlertTriangle };
  const notifTone = { info: "bg-indigo-50 text-indigo-600", success: "bg-emerald-50 text-emerald-600", alert: "bg-amber-50 text-amber-600" };

  const storageUsed = db ? Math.min(50, 8 + db.projects.reduce((a, p) => a + (p.status === "Completed" ? 1.2 : 2.6), 0)) : 0;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/goo-mark.png" alt="G∞ Solutions" className="h-8 w-auto" />
          <span>
            <span className="block font-display text-[15px] font-bold leading-none tracking-tight text-foreground">G∞ Solutions</span>
            <span className="mt-1 block text-[8px] font-semibold uppercase tracking-[0.2em] text-muted">Innovate • Secure • Grow</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {nav.map((n) => (
          <NavLink
            key={n.to} to={n.to} end={n.end}
            className={({ isActive }) => cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
              isActive ? "bg-brand font-semibold text-white shadow-md shadow-brand/25" : "text-muted hover:bg-surface-2 hover:text-foreground",
            )}
          >
            <n.icon className="h-[18px] w-[18px]" />
            {n.label}
          </NavLink>
        ))}
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted transition-all hover:bg-danger/5 hover:text-danger">
          <LogOut className="h-[18px] w-[18px]" /> Logout
        </button>
      </nav>

      <div className="p-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-accent p-4 text-white">
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/15 blur-xl" />
          <Database className="h-6 w-6 text-white/90" />
          <div className="mt-2 flex items-baseline justify-between">
            <p className="text-sm font-bold">Storage</p>
            <p className="text-xs font-semibold text-white/85">{storageUsed.toFixed(1)} / 50 GB</p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-white" style={{ width: `${(storageUsed / 50) * 100}%` }} />
          </div>
          {user.role === "Admin" && (
            <button onClick={resetData} className="mt-3 w-full rounded-lg bg-white/20 py-1.5 text-xs font-semibold backdrop-blur transition-colors hover:bg-white/30">
              Reset Demo Data
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-surface lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-2xl animate-fade-up">{sidebar}</aside>
          <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-4 top-4 rounded-lg bg-white/90 p-2 text-foreground shadow-md ring-1 ring-line hover:bg-white">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur lg:px-6">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground lg:hidden">
            <Menu className="h-5 w-5" />
          </button>

          {/* Global search */}
          <div className="relative hidden w-full max-w-sm md:block">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <form onSubmit={searchSubmit}>
              <input
                id="global-search" value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="Search anything…  (Ctrl + K)" aria-label="Search users and projects"
                className="w-full rounded-xl border border-line bg-surface-2/70 py-2 pl-10 pr-3 text-sm text-foreground placeholder:text-muted/70 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </form>
            {q.trim() && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-xl animate-fade-up">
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

          <div className="flex-1" />

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button onClick={() => setNotifOpen((s) => !s)} aria-label="Notifications" aria-expanded={notifOpen}
              className="relative rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">{unread}</span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl animate-fade-up">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="font-display text-sm font-bold text-foreground">Notifications</p>
                  {unread > 0 && (
                    <button onClick={() => markAll()} className="text-xs font-semibold text-brand hover:underline">Mark all read</button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifs.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">You're all caught up.</p>}
                  {notifs.slice(0, 8).map((n) => {
                    const Icon = notifIcon[n.kind];
                    return (
                      <button key={n.id} onClick={() => store.markNotifRead(n.id)}
                        className={cn("flex w-full items-start gap-3 border-b border-line/60 px-4 py-3 text-left transition-colors last:border-0 hover:bg-surface-2/60", !n.read && "bg-brand-soft/40")}>
                        <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", notifTone[n.kind])}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">{n.title}</span>
                          <span className="block text-xs leading-snug text-muted">{n.message}</span>
                          <span className="mt-0.5 block text-[10px] text-muted">{timeAgo(n.at)}</span>
                        </span>
                        {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Profile menu */}
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}
              className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2 transition-colors hover:bg-surface-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-white" style={{ background: avatarColor(user.id + user.name) }}>
                {initials(user.name)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold leading-tight text-foreground">{user.name}</span>
                <span className="block text-[10px] leading-tight text-muted">{user.role}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted" />
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-2xl animate-fade-up">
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
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-6 lg:py-7">{children}</main>
      </div>

      <Toaster />
    </div>
  );

  function markAll() {
    store.markAllNotifsRead();
  }
}