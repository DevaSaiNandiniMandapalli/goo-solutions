import { useState } from "react";
import { User, Bell, Palette, Lock, RotateCcw, Check, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useStore, type Settings as SettingsData } from "@/lib/store";
import { PageHeader, btnPrimary, inputCls, labelCls } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account & Security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function Settings() {
  const { db, user, saveProfile, changePassword, saveNotifPrefs, saveAppearance, saveDefaultLanding, resetDemoData, pushNotif } = useStore();
  const [tab, setTab] = useState<TabId>("profile");

  if (!db || !user) return null;

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your profile, security and workspace preferences" />

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* Tab nav */}
        <nav className="card h-fit p-2 animate-fade-up" aria-label="Settings sections">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                tab === t.id ? "bg-brand font-semibold text-white shadow-sm shadow-brand/25" : "text-muted hover:bg-surface-2 hover:text-foreground",
              )}>
              <t.icon className="h-[18px] w-[18px]" /> {t.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {tab === "profile" && <ProfileTab db={db} onSave={saveProfile} />}
          {tab === "account" && <AccountTab onChangePassword={changePassword} onReset={() => {
            if (window.confirm("Reset ALL data (users, projects, activity, settings) back to the original demo dataset?")) {
              resetDemoData();
              toast("success", "Demo data restored to factory defaults");
            }
          }} />}
          {tab === "notifications" && <NotifTab prefs={db.settings.notifPrefs} onSave={(p) => { saveNotifPrefs(p); pushNotif({ title: "Preferences saved", message: "Your notification preferences were updated.", kind: "success" }); toast("success", "Notification preferences saved"); }} />}
          {tab === "appearance" && <AppearanceTab current={db.settings.appearance.accent} landing={db.settings.defaultLanding} onAccent={saveAppearance} onLanding={(p) => { saveDefaultLanding(p); toast("success", "Default landing page updated"); }} />}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ db, onSave }: { db: { settings: SettingsData }; onSave: (i: { displayName: string; email: string; bio: string }) => { ok: boolean; error?: string } }) {
  const [name, setName] = useState(db.settings.displayName);
  const [email, setEmail] = useState(db.settings.email);
  const [bio, setBio] = useState(db.settings.bio);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = onSave({ displayName: name, email, bio });
    if (res.ok) toast("success", "Profile saved");
    else setError(res.error ?? "Failed to save profile");
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-6 animate-fade-up">
      <h2 className="font-display text-base font-bold text-foreground">Profile Settings</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sp-name" className={labelCls}>Display name</label>
          <input id="sp-name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls + " mt-1.5"} required />
        </div>
        <div>
          <label htmlFor="sp-email" className={labelCls}>Email</label>
          <input id="sp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls + " mt-1.5"} required />
        </div>
      </div>
      <div>
        <label htmlFor="sp-bio" className={labelCls}>Bio</label>
        <textarea id="sp-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className={inputCls + " mt-1.5 resize-none"} placeholder="Tell your team about yourself…" />
      </div>
      {error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger"><AlertCircle className="h-4 w-4" /> {error}</p>}
      <div className="flex justify-end">
        <button type="submit" className={btnPrimary}>Save Profile</button>
      </div>
    </form>
  );
}

function AccountTab({ onChangePassword, onReset }: {
  onChangePassword: (current: string, next: string) => { ok: boolean; error?: string };
  onReset: () => void;
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next !== confirm) { setError("New passwords do not match."); return; }
    const res = onChangePassword(current, next);
    if (res.ok) {
      toast("success", "Password changed successfully");
      setCurrent(""); setNext(""); setConfirm("");
    } else setError(res.error ?? "Failed to change password");
  }

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="card space-y-4 p-6 animate-fade-up">
        <h2 className="font-display text-base font-bold text-foreground">Change Password</h2>
        <div>
          <label htmlFor="cp-current" className={labelCls}>Current password</label>
          <div className="relative mt-1.5">
            <input id="cp-current" type={show ? "text" : "password"} value={current} onChange={(e) => setCurrent(e.target.value)} className={inputCls + " pr-11"} required autoComplete="current-password" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide passwords" : "Show passwords"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cp-next" className={labelCls}>New password</label>
            <input id="cp-next" type={show ? "text" : "password"} value={next} onChange={(e) => setNext(e.target.value)} className={inputCls + " mt-1.5"} required autoComplete="new-password" placeholder="Min 8 chars, letters + numbers" />
          </div>
          <div>
            <label htmlFor="cp-confirm" className={labelCls}>Confirm new password</label>
            <input id="cp-confirm" type={show ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls + " mt-1.5"} required autoComplete="new-password" />
          </div>
        </div>
        {error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger"><AlertCircle className="h-4 w-4" /> {error}</p>}
        <div className="flex justify-end">
          <button type="submit" className={btnPrimary}><Lock className="h-4 w-4" /> Update Password</button>
        </div>
      </form>

      <div className="card p-6 animate-fade-up">
        <h2 className="font-display text-base font-bold text-foreground">Demo Data</h2>
        <p className="mt-1 text-sm text-muted">Restore the workspace to its original demo dataset. All changes you've made — users, projects, activity — will be reset.</p>
        <button onClick={onReset} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-4 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger/10">
          <RotateCcw className="h-4 w-4" /> Reset Demo Data
        </button>
      </div>
    </div>
  );
}

function NotifTab({ prefs, onSave }: { prefs: SettingsData["notifPrefs"]; onSave: (p: SettingsData["notifPrefs"]) => void }) {
  const [local, setLocal] = useState(prefs);
  const items: Array<{ key: keyof SettingsData["notifPrefs"]; label: string; desc: string }> = [
    { key: "emailDigest", label: "Email digest", desc: "A daily summary of workspace activity." },
    { key: "projectUpdates", label: "Project updates", desc: "Progress changes, completions and due-date reminders." },
    { key: "securityAlerts", label: "Security alerts", desc: "Suspicious sign-ins and security scan results." },
    { key: "weeklyReport", label: "Weekly report", desc: "Analytics highlights delivered every Monday." },
  ];

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(local); }} className="card p-6 animate-fade-up">
      <h2 className="font-display text-base font-bold text-foreground">Notification Preferences</h2>
      <div className="mt-4 divide-y divide-line">
        {items.map((it) => (
          <label key={it.key} className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <span>
              <span className="block text-sm font-semibold text-foreground">{it.label}</span>
              <span className="block text-xs text-muted">{it.desc}</span>
            </span>
            <span className="relative inline-flex">
              <input type="checkbox" checked={local[it.key]} onChange={(e) => setLocal({ ...local, [it.key]: e.target.checked })} className="peer sr-only" />
              <span className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand" />
              <span className="pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
            </span>
          </label>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <button type="submit" className={btnPrimary}><Check className="h-4 w-4" /> Save Preferences</button>
      </div>
    </form>
  );
}

const ACCENTS = [
  { id: "red", name: "Vivid Red", brand: "#dc2626", soft: "#fef2f2" },
  { id: "rose", name: "Rose", brand: "#e11d48", soft: "#fff1f2" },
  { id: "orange", name: "Orange", brand: "#ea580c", soft: "#fff7ed" },
] as const;

function AppearanceTab({ current, landing, onAccent, onLanding }: {
  current: SettingsData["appearance"]["accent"]; landing: string;
  onAccent: (a: SettingsData["appearance"]["accent"]) => void;
  onLanding: (p: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="card p-6 animate-fade-up">
        <h2 className="font-display text-base font-bold text-foreground">Accent Colour</h2>
        <p className="mt-1 text-sm text-muted">Personalise the brand colour used across buttons, charts and highlights.</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {ACCENTS.map((a) => (
            <button key={a.id} type="button" onClick={() => { onAccent(a.id); toast("success", `Accent changed to ${a.name}`); }}
              aria-pressed={current === a.id}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                current === a.id ? "border-current shadow-md" : "border-line hover:border-muted/40",
              )}
              style={current === a.id ? { color: a.brand } : undefined}>
              <span className="h-9 w-9 rounded-full ring-2 ring-white" style={{ background: `linear-gradient(135deg, ${a.brand}, ${a.brand}cc)` }} />
              <span className={cn("text-xs font-semibold", current === a.id ? "text-foreground" : "text-muted")}>{a.name}</span>
              {current === a.id && <Check className="h-3.5 w-3.5" />}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-6 animate-fade-up">
        <h2 className="font-display text-base font-bold text-foreground">Default Landing Page</h2>
        <p className="mt-1 text-sm text-muted">Where you land after signing in.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "/dashboard", label: "Dashboard" },
            { id: "/projects", label: "Projects" },
            { id: "/reports", label: "Reports" },
          ].map((o) => (
            <button key={o.id} type="button" onClick={() => onLanding(o.id)}
              className={cn(
                "rounded-xl border px-4 py-2 text-sm font-semibold transition-all",
                landing === o.id ? "border-brand bg-brand-soft text-brand ring-1 ring-brand/20" : "border-line text-muted hover:border-brand/40 hover:text-foreground",
              )}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}