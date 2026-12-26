import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { seedDb, type SeedDb, type SeedUser, type SeedProject, type SeedActivity, type SeedNotif } from "./seed";
import { nowStamp, uid } from "./utils";

const DB_KEY = "gs-db-v1";
const SESSION_KEY = "gs-session-v1";

export type Role = "Admin" | "Member" | "Viewer";
export type User = SeedUser;
export type Project = SeedProject;
export type Activity = SeedActivity;
export type Notif = SeedNotif;
export type Settings = SeedDb["settings"];

export interface SessionUser { id: string; name: string; email: string; role: Role; }

interface StoreValue {
  ready: boolean;
  db: SeedDb | null;
  user: SessionUser | null;
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: SessionUser };
  logout: () => void;
  // users
  addUser: (input: { name: string; email: string; role: Role; password: string; status: "Active" | "Suspended" }) => { ok: boolean; error?: string };
  updateUser: (id: string, input: { name: string; email: string; role: Role; status: "Active" | "Suspended" }) => { ok: boolean; error?: string };
  deleteUser: (id: string) => { ok: boolean; error?: string };
  toggleUserStatus: (id: string) => { ok: boolean; error?: string };
  // projects
  addProject: (input: { name: string; description: string; status: Project["status"]; progress: number; tags: string[]; ownerId: string; dueDate: string; tasksTotal: number; tasksDone: number }) => { ok: boolean; error?: string; id?: string };
  updateProject: (id: string, input: Partial<Omit<Project, "id" | "createdAt">>) => { ok: boolean; error?: string };
  deleteProject: (id: string) => { ok: boolean; error?: string };
  // notifications
  markNotifRead: (id: string) => void;
  markAllNotifsRead: () => void;
  pushNotif: (n: { title: string; message: string; kind: Notif["kind"] }) => void;
  // settings
  saveProfile: (input: { displayName: string; email: string; bio: string }) => { ok: boolean; error?: string };
  changePassword: (current: string, next: string) => { ok: boolean; error?: string };
  saveNotifPrefs: (prefs: Settings["notifPrefs"]) => void;
  saveAppearance: (accent: Settings["appearance"]["accent"]) => void;
  saveDefaultLanding: (path: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

function loadDb(): SeedDb {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as SeedDb;
  } catch { /* corrupted → reseed */ }
  return seedDb();
}

const ACCENTS: Record<Settings["appearance"]["accent"], [string, string, string]> = {
  red: ["#f20d18", "#ff4d55", "#2a0a0e"],
  rose: ["#f43f5e", "#fb7185", "#2a0a12"],
  orange: ["#f97316", "#fb923c", "#2a1508"],
};

function applyAccent(accent: Settings["appearance"]["accent"]) {
  const [brand, strong, soft] = ACCENTS[accent] ?? ACCENTS.red;
  const root = document.documentElement;
  root.style.setProperty("--brand", brand);
  root.style.setProperty("--brand-strong", strong);
  root.style.setProperty("--brand-soft", soft);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [db, setDb] = useState<SeedDb | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);

  // Hydrate once
  useEffect(() => {
    const loaded = loadDb();
    setDb(loaded);
    applyAccent(loaded.settings.appearance.accent);
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as SessionUser);
    } catch { /* ignore */ }
    setReady(true);
  }, []);

  // Persist
  useEffect(() => {
    if (db) {
      try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* quota */ }
    }
  }, [db]);
  useEffect(() => {
    try {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    } catch { /* ignore */ }
  }, [user]);

  const value = useMemo<StoreValue>(() => {
    function log(type: string, message: string) {
      setDb((d) => {
        if (!d) return d;
        const entry: Activity = { id: uid("act"), type, message, actor: "You", at: nowStamp() };
        return { ...d, activities: [entry, ...d.activities].slice(0, 40) };
      });
    }

    return {
      ready,
      db,
      user,

      login(email, password) {
        if (!db) return { ok: false, error: "Store is still loading. Try again." };
        const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
        if (!u || u.password !== password) return { ok: false, error: "Invalid email or password." };
        if (u.status === "Suspended") return { ok: false, error: "This account has been suspended. Contact an administrator." };
        const session: SessionUser = { id: u.id, name: u.name, email: u.email, role: u.role };
        setUser(session);
        // touch lastActive
        setDb((d) => d ? { ...d, users: d.users.map((x) => x.id === u.id ? { ...x, lastActive: nowStamp() } : x) } : d);
        return { ok: true, user: session };
      },

      logout() {
        setUser(null);
      },

      addUser(input) {
        if (!db) return { ok: false, error: "Store is still loading." };
        const email = input.email.trim().toLowerCase();
        if (input.name.trim().length < 2) return { ok: false, error: "Name must be at least 2 characters." };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
        if (db.users.some((u) => u.email.toLowerCase() === email)) return { ok: false, error: "A user with this email already exists." };
        if (input.password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
        const u: User = {
          id: uid("usr"), name: input.name.trim(), email, password: input.password,
          role: input.role, status: input.status, joinedAt: nowStamp().slice(0, 10),
          lastActive: nowStamp(), avatarSeed: uid("a"),
        };
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            users: [...d.users, u],
            userGrowth: d.userGrowth.map((g, i) => i === d.userGrowth.length - 1 ? { ...g, users: g.users + 1 } : g),
            activities: [{ id: uid("act"), type: "user", message: `New user "${u.email}" registered`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
            notifications: [{ id: uid("ntf"), title: "New member", message: `${u.name} joined the workspace.`, at: nowStamp(), read: false, kind: "info" as const }, ...d.notifications].slice(0, 40),
          };
        });
        return { ok: true };
      },

      updateUser(id, input) {
        if (!db) return { ok: false, error: "Store is still loading." };
        const email = input.email.trim().toLowerCase();
        if (input.name.trim().length < 2) return { ok: false, error: "Name must be at least 2 characters." };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
        if (db.users.some((u) => u.id !== id && u.email.toLowerCase() === email)) return { ok: false, error: "Another user already uses this email." };
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            users: d.users.map((u) => u.id === id ? { ...u, name: input.name.trim(), email, role: input.role, status: input.status } : u),
            activities: [{ id: uid("act"), type: "user", message: `User "${email}" updated`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
          };
        });
        return { ok: true };
      },

      deleteUser(id) {
        if (!db) return { ok: false, error: "Store is still loading." };
        const target = db.users.find((u) => u.id === id);
        if (!target) return { ok: false, error: "User not found." };
        if (id === user?.id) return { ok: false, error: "You cannot delete your own account while signed in." };
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            users: d.users.filter((u) => u.id !== id),
            projects: d.projects.map((p) => p.ownerId === id ? { ...p, ownerId: d.users.find((u) => u.id !== id && u.role === "Admin")?.id ?? "" } : p),
            activities: [{ id: uid("act"), type: "user", message: `User "${target.email}" deleted`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
          };
        });
        return { ok: true };
      },

      toggleUserStatus(id) {
        if (!db) return { ok: false, error: "Store is still loading." };
        const target = db.users.find((u) => u.id === id);
        if (!target) return { ok: false, error: "User not found." };
        if (id === user?.id) return { ok: false, error: "You cannot suspend your own account." };
        const next = target.status === "Active" ? "Suspended" : "Active";
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            users: d.users.map((u) => u.id === id ? { ...u, status: next } : u),
            activities: [{ id: uid("act"), type: "user", message: `User "${target.email}" ${next === "Active" ? "activated" : "suspended"}`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
          };
        });
        return { ok: true };
      },

      addProject(input) {
        if (!db) return { ok: false, error: "Store is still loading." };
        if (input.name.trim().length < 3) return { ok: false, error: "Project name must be at least 3 characters." };
        const tasksTotal = Math.max(1, Math.round(input.tasksTotal));
        const tasksDone = Math.min(tasksTotal, Math.max(0, Math.round(input.tasksDone)));
        const p: Project = {
          id: uid("prj"), name: input.name.trim(), description: input.description.trim(),
          status: input.status, progress: Math.round((tasksDone / tasksTotal) * 100),
          tags: input.tags, ownerId: input.ownerId || db.users[0]?.id || "",
          dueDate: input.dueDate, createdAt: nowStamp().slice(0, 10),
          tasksTotal, tasksDone,
        };
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            projects: [p, ...d.projects],
            activities: [{ id: uid("act"), type: "project", message: `New project "${p.name}" created`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
            notifications: [{ id: uid("ntf"), title: "Project created", message: `"${p.name}" is now ${p.status.toLowerCase()}.`, at: nowStamp(), read: false, kind: "info" as const }, ...d.notifications].slice(0, 40),
          };
        });
        return { ok: true, id: p.id };
      },

      updateProject(id, input) {
        if (!db) return { ok: false, error: "Store is still loading." };
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            projects: d.projects.map((p) => {
              if (p.id !== id) return p;
              const merged = { ...p, ...input };
              if (input.tasksTotal !== undefined || input.tasksDone !== undefined) {
                const total = Math.max(1, Math.round(merged.tasksTotal));
                const done = Math.min(total, Math.max(0, Math.round(merged.tasksDone)));
                merged.tasksTotal = total;
                merged.tasksDone = done;
                merged.progress = Math.round((done / total) * 100);
                if (merged.progress === 100 && merged.status === "Active") merged.status = "Completed";
              }
              return merged;
            }),
            activities: [{ id: uid("act"), type: "project", message: `Project "${input.name ?? "record"}" updated`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
          };
        });
        return { ok: true };
      },

      deleteProject(id) {
        if (!db) return { ok: false, error: "Store is still loading." };
        const target = db.projects.find((p) => p.id === id);
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            projects: d.projects.filter((p) => p.id !== id),
            activities: [{ id: uid("act"), type: "project", message: `Project "${target?.name ?? id}" deleted`, actor: "You", at: nowStamp() }, ...d.activities].slice(0, 40),
          };
        });
        return { ok: true };
      },

      markNotifRead(id) {
        setDb((d) => d ? { ...d, notifications: d.notifications.map((n) => n.id === id ? { ...n, read: true } : n) } : d);
      },

      markAllNotifsRead() {
        setDb((d) => d ? { ...d, notifications: d.notifications.map((n) => ({ ...n, read: true })) } : d);
      },

      pushNotif(n) {
        setDb((d) => {
          if (!d) return d;
          const item: Notif = { id: uid("ntf"), title: n.title, message: n.message, at: nowStamp(), read: false, kind: n.kind };
          return { ...d, notifications: [item, ...d.notifications].slice(0, 40) };
        });
      },

      saveProfile(input) {
        if (!db) return { ok: false, error: "Store is still loading." };
        if (input.displayName.trim().length < 2) return { ok: false, error: "Name must be at least 2 characters." };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return { ok: false, error: "Enter a valid email address." };
        setDb((d) => {
          if (!d) return d;
          return {
            ...d,
            settings: { ...d.settings, displayName: input.displayName.trim(), email: input.email.trim(), bio: input.bio.trim() },
            users: d.users.map((u) => u.id === user?.id ? { ...u, name: input.displayName.trim(), email: input.email.trim() } : u),
          };
        });
        if (user && (user.name !== input.displayName.trim() || user.email !== input.email.trim())) {
          setUser({ ...user, name: input.displayName.trim(), email: input.email.trim() });
        }
        log("settings", "Profile updated");
        return { ok: true };
      },

      changePassword(current, next) {
        if (!db || !user) return { ok: false, error: "Not signed in." };
        const me = db.users.find((u) => u.id === user.id);
        if (!me) return { ok: false, error: "Account not found." };
        if (me.password !== current) return { ok: false, error: "Current password is incorrect." };
        if (next.length < 8) return { ok: false, error: "New password must be at least 8 characters." };
        if (!/[A-Za-z]/.test(next) || !/[0-9]/.test(next)) return { ok: false, error: "New password must include letters and numbers." };
        setDb((d) => d ? { ...d, users: d.users.map((u) => u.id === user.id ? { ...u, password: next } : u) } : d);
        log("security", "Password changed successfully");
        return { ok: true };
      },

      saveNotifPrefs(prefs) {
        setDb((d) => d ? { ...d, settings: { ...d.settings, notifPrefs: prefs } } : d);
      },

      saveAppearance(accent) {
        setDb((d) => d ? { ...d, settings: { ...d.settings, appearance: { accent } } } : d);
        applyAccent(accent);
      },

      saveDefaultLanding(path) {
        setDb((d) => d ? { ...d, settings: { ...d.settings, defaultLanding: path } } : d);
      },

      resetDemoData() {
        const fresh = seedDb();
        setDb(fresh);
        applyAccent(fresh.settings.appearance.accent);
      },
    };
  }, [db, user, ready]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}