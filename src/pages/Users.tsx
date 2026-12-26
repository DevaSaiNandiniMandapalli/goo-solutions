import { useMemo, useState } from "react";
import { UserPlus, Search, Users as UsersIcon, MoreHorizontal, Pencil, Trash2, ShieldBan, ShieldCheck } from "lucide-react";
import { useStore, type Role } from "@/lib/store";
import { PageHeader, Badge, statusTone, Avatar, Modal, ConfirmDialog, EmptyState, btnPrimary, inputCls, labelCls } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn, formatDate, timeAgo } from "@/lib/utils";

export default function Users() {
  const store = useStore();
  const { db, user } = store;
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<"All" | Role>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Suspended">("All");
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [rowMenu, setRowMenu] = useState<string | null>(null);

  const canManage = user?.role === "Admin";

  const filtered = useMemo(() => {
    if (!db) return [];
    const query = q.trim().toLowerCase();
    return db.users.filter((u) => {
      if (roleFilter !== "All" && u.role !== roleFilter) return false;
      if (statusFilter !== "All" && u.status !== statusFilter) return false;
      if (query && !(u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query))) return false;
      return true;
    });
  }, [db, q, roleFilter, statusFilter]);

  const editUser = db?.users.find((u) => u.id === editTarget) ?? null;
  const deleteUser = db?.users.find((u) => u.id === deleteTarget) ?? null;

  if (!db || !user) return null;

  return (
    <div>
      <PageHeader title="Users" subtitle={`${db.users.length} users · ${db.users.filter((u) => u.status === "Active").length} active`}>
        {canManage && (
          <button onClick={() => setAddOpen(true)} className={btnPrimary}>
            <UserPlus className="h-4 w-4" /> Add User
          </button>
        )}
      </PageHeader>

      {/* Filters */}
      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4 animate-fade-up">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" aria-label="Search users"
            className={inputCls + " pl-10"} />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as Role | "All")} aria-label="Filter by role"
          className={inputCls + " w-auto cursor-pointer"}>
          <option value="All">All roles</option>
          <option value="Admin">Admin</option>
          <option value="Member">Member</option>
          <option value="Viewer">Viewer</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="Filter by status"
          className={inputCls + " w-auto cursor-pointer"}>
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      {/* Table (desktop) / cards (mobile) */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={UsersIcon} title="No users found" message="Try adjusting your search or filters, or add a new user.">
            {canManage && <button onClick={() => setAddOpen(true)} className={btnPrimary}><UserPlus className="h-4 w-4" /> Add User</button>}
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card hidden overflow-hidden md:block animate-fade-up">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface-2/60 text-xs uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 font-semibold">Last Active</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="border-b border-line/60 transition-colors last:border-0 hover:bg-surface-2/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} id={u.avatarSeed} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{u.name}{u.id === user.id && <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand ring-1 ring-brand/15">You</span>}</p>
                            <p className="truncate text-xs text-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><Badge tone={statusTone(u.role)}>{u.role}</Badge></td>
                      <td className="px-5 py-3.5"><Badge tone={statusTone(u.status)}>{u.status}</Badge></td>
                      <td className="px-5 py-3.5 text-muted">{formatDate(u.joinedAt)}</td>
                      <td className="px-5 py-3.5 text-muted">{timeAgo(u.lastActive)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {canManage ? (
                            <>
                              <button onClick={() => setEditTarget(u.id)} aria-label={"Edit " + u.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand-soft hover:text-brand">
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={async () => {
                                  const res = store.toggleUserStatus(u.id);
                                  if (res.ok) toast("success", u.status === "Active" ? "User suspended" : "User activated");
                                  else toast("error", res.error ?? "Failed");
                                }}
                                disabled={u.id === user.id}
                                aria-label={u.status === "Active" ? "Suspend " + u.name : "Activate " + u.name}
                                className="rounded-lg p-2 text-muted transition-colors hover:bg-amber-500/10 hover:text-amber-400 disabled:cursor-not-allowed disabled:opacity-40">
                                {u.status === "Active" ? <ShieldBan className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                              </button>
                              <button onClick={() => setDeleteTarget(u.id)} disabled={u.id === user.id} aria-label={"Delete " + u.name}
                                className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-muted">View only</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((u) => (
              <div key={u.id} className="card relative p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} id={u.avatarSeed} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{u.name}</p>
                      <p className="truncate text-xs text-muted">{u.email}</p>
                    </div>
                  </div>
                  {canManage && (
                    <button onClick={() => setRowMenu(rowMenu === u.id ? null : u.id)} aria-label="Actions" className="rounded-lg p-2 text-muted hover:bg-surface-2">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone(u.role)}>{u.role}</Badge>
                  <Badge tone={statusTone(u.status)}>{u.status}</Badge>
                  <span className="text-xs text-muted">Joined {formatDate(u.joinedAt)}</span>
                </div>
                {rowMenu === u.id && (
                  <div className="absolute right-3 top-14 z-10 w-44 rounded-xl border border-line bg-surface p-1.5 shadow-xl animate-fade-up">
                    <button onClick={() => { setEditTarget(u.id); setRowMenu(null); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface-2">
                      <Pencil className="h-4 w-4 text-muted" /> Edit
                    </button>
                    <button onClick={() => { const r = store.toggleUserStatus(u.id); if (r.ok) toast("success", u.status === "Active" ? "User suspended" : "User activated"); else toast("error", r.error ?? "Failed"); setRowMenu(null); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-surface-2">
                      {u.status === "Active" ? <ShieldBan className="h-4 w-4 text-muted" /> : <ShieldCheck className="h-4 w-4 text-muted" />}
                      {u.status === "Active" ? "Suspend" : "Activate"}
                    </button>
                    <button onClick={() => { setDeleteTarget(u.id); setRowMenu(null); }} disabled={u.id === user.id}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger/10 disabled:opacity-40">
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add / Edit modal */}
      <UserFormModal
        key={editTarget ?? "new"}
        open={addOpen || !!editTarget}
        onClose={() => { setAddOpen(false); setEditTarget(null); }}
        user={editUser ? { id: editUser.id, name: editUser.name, email: editUser.email, role: editUser.role, status: editUser.status } : null}
        onSubmit={(input) => {
          const res = editUser ? store.updateUser(editUser.id, input) : store.addUser({ ...input, password: (input as { password?: string }).password ?? "Passw0rd!" });
          if (res.ok) { toast("success", editUser ? "User updated" : "User created — default password: Passw0rd!"); return true; }
          toast("error", res.error ?? "Failed");
          return false;
        }}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete user?"
        message={deleteUser ? `This permanently removes ${deleteUser.name} (${deleteUser.email}) from the workspace. Projects they own will be reassigned.` : ""}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const res = store.deleteUser(deleteTarget);
          if (res.ok) toast("success", "User deleted");
          else toast("error", res.error ?? "Failed to delete");
        }}
      />
    </div>
  );
}

function UserFormModal({ open, onClose, user, onSubmit }: {
  open: boolean; onClose: () => void;
  user: { id: string; name: string; email: string; role: Role; status: "Active" | "Suspended" } | null;
  onSubmit: (input: { name: string; email: string; role: Role; status: "Active" | "Suspended"; password?: string }) => boolean;
}) {
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [role, setRole] = useState<Role>(user?.role ?? "Member");
  const [status, setStatus] = useState<"Active" | "Suspended">(user?.status ?? "Active");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const isNew = !user;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = onSubmit({ name, email, role, status, password });
    if (res) onClose();
    else setError("Check the highlighted requirements and try again.");
  }

  return (
    <Modal open={open} onClose={onClose} title={isNew ? "Add New User" : "Edit User"}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="uf-name" className={labelCls}>Full name</label>
          <input id="uf-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Cooper" className={inputCls + " mt-1.5"} />
        </div>
        <div>
          <label htmlFor="uf-email" className={labelCls}>Email address</label>
          <input id="uf-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@goosolutions.io" className={inputCls + " mt-1.5"} />
        </div>
        {isNew && (
          <div>
            <label htmlFor="uf-password" className={labelCls}>Initial password</label>
            <input id="uf-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters (default: Passw0rd!)" className={inputCls + " mt-1.5"} />
            <p className="mt-1 text-xs text-muted">Leave blank to use the default demo password.</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="uf-role" className={labelCls}>Role</label>
            <select id="uf-role" value={role} onChange={(e) => setRole(e.target.value as Role)} className={inputCls + " mt-1.5 cursor-pointer"}>
              <option value="Admin">Admin</option>
              <option value="Member">Member</option>
              <option value="Viewer">Viewer</option>
            </select>
          </div>
          <div>
            <label htmlFor="uf-status" className={labelCls}>Status</label>
            <select id="uf-status" value={status} onChange={(e) => setStatus(e.target.value as "Active" | "Suspended")} className={inputCls + " mt-1.5 cursor-pointer"}>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2">Cancel</button>
          <button type="submit" className={btnPrimary}>{isNew ? "Create User" : "Save Changes"}</button>
        </div>
      </form>
    </Modal>
  );
}