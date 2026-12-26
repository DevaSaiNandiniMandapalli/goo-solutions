export interface SeedUser {
  id: string; name: string; email: string; password: string; role: "Admin" | "Member" | "Viewer";
  status: "Active" | "Suspended"; joinedAt: string; lastActive: string; avatarSeed: string;
}

export interface SeedProject {
  id: string; name: string; description: string; status: "Active" | "Completed" | "Paused";
  progress: number; tags: string[]; ownerId: string; dueDate: string; createdAt: string;
  tasksTotal: number; tasksDone: number;
}

export interface SeedActivity { id: string; type: string; message: string; actor: string; at: string; }
export interface SeedNotif { id: string; title: string; message: string; at: string; read: boolean; kind: "info" | "success" | "alert"; }

export interface SeedDb {
  users: SeedUser[];
  projects: SeedProject[];
  activities: SeedActivity[];
  notifications: SeedNotif[];
  userGrowth: Array<{ month: string; users: number }>;
  storageHistory: Array<{ month: string; gb: number }>;
  uptime: number[];
  settings: {
    displayName: string; email: string; bio: string;
    notifPrefs: { emailDigest: boolean; projectUpdates: boolean; securityAlerts: boolean; weeklyReport: boolean };
    appearance: { accent: "red" | "rose" | "orange" };
    defaultLanding: string;
  };
}

function monthsBack(n: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

export function seedDb(): SeedDb {
  const users: SeedUser[] = [
    { id: "usr-admin", name: "Nanduu Admin", email: "admin@goosolutions.io", password: "Admin@123", role: "Admin", status: "Active", joinedAt: "2025-01-12", lastActive: "2026-12-26 09:40:00", avatarSeed: "usr-admin" },
    { id: "usr-member", name: "Ravi Member", email: "member@goosolutions.io", password: "Member@123", role: "Member", status: "Active", joinedAt: "2025-03-04", lastActive: "2026-12-25 18:12:00", avatarSeed: "usr-member" },
    { id: "usr-3", name: "Aisha Khan", email: "aisha.khan@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Active", joinedAt: "2025-04-18", lastActive: "2026-12-24 11:03:00", avatarSeed: "usr-3" },
    { id: "usr-4", name: "Diego Alvarez", email: "diego.alvarez@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Active", joinedAt: "2025-05-02", lastActive: "2026-12-23 16:45:00", avatarSeed: "usr-4" },
    { id: "usr-5", name: "Mei Lin", email: "mei.lin@goosolutions.io", password: "Passw0rd!", role: "Viewer", status: "Active", joinedAt: "2025-06-21", lastActive: "2026-12-20 10:20:00", avatarSeed: "usr-5" },
    { id: "usr-6", name: "Tom Becker", email: "tom.becker@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Suspended", joinedAt: "2025-07-09", lastActive: "2026-11-02 08:55:00", avatarSeed: "usr-6" },
    { id: "usr-7", name: "Priya Sharma", email: "priya.sharma@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Active", joinedAt: "2025-08-14", lastActive: "2026-12-22 14:30:00", avatarSeed: "usr-7" },
    { id: "usr-8", name: "Leo Martins", email: "leo.martins@goosolutions.io", password: "Passw0rd!", role: "Viewer", status: "Active", joinedAt: "2025-09-30", lastActive: "2026-12-18 09:10:00", avatarSeed: "usr-8" },
    { id: "usr-9", name: "Sara Osman", email: "sara.osman@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Active", joinedAt: "2025-11-05", lastActive: "2026-12-21 13:00:00", avatarSeed: "usr-9" },
    { id: "usr-10", name: "Ivan Petrov", email: "ivan.petrov@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Active", joinedAt: "2026-01-22", lastActive: "2026-12-19 17:25:00", avatarSeed: "usr-10" },
    { id: "usr-11", name: "Grace Wanjiru", email: "grace.wanjiru@goosolutions.io", password: "Passw0rd!", role: "Viewer", status: "Suspended", joinedAt: "2026-03-16", lastActive: "2026-10-11 12:40:00", avatarSeed: "usr-11" },
    { id: "usr-12", name: "Noah Kim", email: "noah.kim@goosolutions.io", password: "Passw0rd!", role: "Member", status: "Active", joinedAt: "2026-06-08", lastActive: "2026-12-26 08:05:00", avatarSeed: "usr-12" },
  ];

  const projects: SeedProject[] = [
    { id: "prj-1", name: "AI Dashboard", description: "Machine-learning insights panel with real-time metrics and anomaly detection for enterprise clients.", status: "Active", progress: 85, tags: ["AI", "Frontend"], ownerId: "usr-3", dueDate: "2027-01-31", createdAt: "2025-09-10", tasksTotal: 40, tasksDone: 34 },
    { id: "prj-2", name: "Cloud Security Suite", description: "Zero-trust access controls, audit logging and threat monitoring across all cloud workloads.", status: "Active", progress: 62, tags: ["Security", "Cloud"], ownerId: "usr-7", dueDate: "2027-03-15", createdAt: "2025-10-05", tasksTotal: 55, tasksDone: 34 },
    { id: "prj-3", name: "Data Analytics", description: "Warehouse pipelines and executive BI dashboards with scheduled reporting.", status: "Active", progress: 45, tags: ["Data", "BI"], ownerId: "usr-9", dueDate: "2027-04-20", createdAt: "2026-01-18", tasksTotal: 60, tasksDone: 27 },
    { id: "prj-4", name: "Mobile App v2", description: "Cross-platform client app rewrite with offline sync and push notifications.", status: "Paused", progress: 30, tags: ["Mobile", "React"], ownerId: "usr-4", dueDate: "2027-06-01", createdAt: "2026-03-02", tasksTotal: 48, tasksDone: 14 },
    { id: "prj-5", name: "Website Redesign", description: "Full marketing site rebuild with a new design system and CMS integration.", status: "Completed", progress: 100, tags: ["Design", "Web"], ownerId: "usr-12", dueDate: "2026-11-30", createdAt: "2025-11-20", tasksTotal: 32, tasksDone: 32 },
    { id: "prj-6", name: "API Gateway", description: "Centralised gateway with rate limiting, auth and usage analytics for all services.", status: "Active", progress: 72, tags: ["Backend", "Infra"], ownerId: "usr-10", dueDate: "2027-02-28", createdAt: "2026-02-11", tasksTotal: 45, tasksDone: 32 },
    { id: "prj-7", name: "Billing Platform", description: "Subscription management, invoicing and payment reconciliation services.", status: "Active", progress: 55, tags: ["Backend", "Fintech"], ownerId: "usr-7", dueDate: "2027-05-10", createdAt: "2026-04-07", tasksTotal: 50, tasksDone: 27 },
    { id: "prj-8", name: "Onboarding Automation", description: "Self-serve onboarding flows with in-app guides and activation emails.", status: "Completed", progress: 100, tags: ["Growth"], ownerId: "usr-3", dueDate: "2026-10-15", createdAt: "2025-12-01", tasksTotal: 24, tasksDone: 24 },
  ];

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = (daysAgo: number, h: number, m: number) => {
    const d = new Date(now.getTime() - daysAgo * 86400000);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(h) + ":" + pad(m) + ":00";
  };

  const activities: SeedActivity[] = [
    { id: "act-1", type: "user", message: "New user \"noah.kim@goosolutions.io\" registered", actor: "Nanduu Admin", at: stamp(0, 8, 12) },
    { id: "act-2", type: "security", message: "Security scan completed successfully — 0 threats found", actor: "System", at: stamp(0, 7, 30) },
    { id: "act-3", type: "project", message: "Project \"Cloud Security Suite\" updated to 62%", actor: "Priya Sharma", at: stamp(1, 15, 45) },
    { id: "act-4", type: "project", message: "New project \"Billing Platform\" created", actor: "Nanduu Admin", at: stamp(2, 10, 20) },
    { id: "act-5", type: "user", message: "User \"tom.becker@goosolutions.io\" suspended", actor: "Nanduu Admin", at: stamp(3, 9, 5) },
    { id: "act-6", type: "settings", message: "Security policy updated — 2FA enforced for admins", actor: "Nanduu Admin", at: stamp(4, 14, 10) },
  ];

  const notifications: SeedNotif[] = [
    { id: "ntf-1", title: "Storage at 45%", message: "Storage usage crossed 22 GB of 50 GB. Consider archiving old project files.", at: stamp(0, 8, 0), read: false, kind: "alert" },
    { id: "ntf-2", title: "Project milestone", message: "\"AI Dashboard\" reached 85% completion.", at: stamp(1, 12, 0), read: false, kind: "success" },
    { id: "ntf-3", title: "New member", message: "Noah Kim joined the workspace.", at: stamp(2, 9, 30), read: false, kind: "info" },
    { id: "ntf-4", title: "Security scan", message: "Weekly security scan completed with no threats detected.", at: stamp(3, 22, 0), read: true, kind: "success" },
    { id: "ntf-5", title: "Maintenance window", message: "Scheduled maintenance on Sunday 02:00–03:00 UTC.", at: stamp(5, 10, 0), read: true, kind: "info" },
  ];

  // 12 months of growth (cumulative users), ending at current total
  const growthMonths = monthsBack(12);
  const total = users.length;
  const userGrowth = growthMonths.map((month, i) => ({
    month,
    users: Math.max(2, Math.round(total * (0.25 + 0.75 * (i / (growthMonths.length - 1))))),
  }));
  userGrowth[userGrowth.length - 1].users = total;

  const storageHistory = growthMonths.map((month, i) => ({
    month,
    gb: Math.round((8 + (22 - 8) * (i / (growthMonths.length - 1))) * 10) / 10,
  }));

  const uptime = [99.91, 99.94, 99.9, 99.96, 99.93, 99.95, 99.92, 99.97];

  return {
    users, projects, activities, notifications, userGrowth, storageHistory, uptime,
    settings: {
      displayName: "Nanduu Admin",
      email: "admin@goosolutions.io",
      bio: "Platform administrator at G∞ Solutions.",
      notifPrefs: { emailDigest: true, projectUpdates: true, securityAlerts: true, weeklyReport: false },
      appearance: { accent: "red" },
      defaultLanding: "/dashboard",
    },
  };
}