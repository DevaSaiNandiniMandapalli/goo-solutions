import { useMemo, useState } from "react";
import { Plus, Search, FolderKanban, Pencil, Trash2, CalendarDays, Tag, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore, type Project } from "@/lib/store";
import { PageHeader, Badge, statusTone, Modal, ConfirmDialog, EmptyState, btnPrimary, inputCls, labelCls, Avatar } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn, formatDate } from "@/lib/utils";

export default function Projects() {
  const store = useStore();
  const { db, user } = store;
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | Project["status"]>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const canManage = user?.role === "Admin" || user?.role === "Member";
  const editProject = db?.projects.find((p) => p.id === editTarget) ?? null;
  const deleteProject = db?.projects.find((p) => p.id === deleteTarget) ?? null;

  const filtered = useMemo(() => {
    if (!db) return [];
    const query = q.trim().toLowerCase();
    return db.projects.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (query && !(p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query) || p.tags.some((t) => t.toLowerCase().includes(query)))) return false;
      return true;
    });
  }, [db, q, statusFilter]);

  if (!db || !user) return null;

  return (
    <div>
      <PageHeader title="Projects" subtitle={`${db.projects.length} projects · ${db.projects.filter((p) => p.status === "Active").length} active`}>
        {canManage && (
          <button onClick={() => { setEditTarget(null); setFormOpen(true); }} className={btnPrimary}>
            <Plus className="h-4 w-4" /> New Project
          </button>
        )}
      </PageHeader>

      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4 animate-fade-up">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects or tags…" aria-label="Search projects" className={inputCls + " pl-10"} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="Filter by status" className={inputCls + " w-auto cursor-pointer"}>
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Paused">Paused</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={FolderKanban} title="No projects found" message="Adjust your filters or create your first project to get started.">
            {canManage && <button onClick={() => { setEditTarget(null); setFormOpen(true); }} className={btnPrimary}><Plus className="h-4 w-4" /> New Project</button>}
          </EmptyState>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 animate-fade-up">
          {filtered.map((p) => {
            const owner = db.users.find((u) => u.id === p.ownerId);
            const overdue = p.status !== "Completed" && p.dueDate < new Date().toISOString().slice(0, 10);
            return (
              <div key={p.id} className="card group flex flex-col p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-base font-bold leading-snug text-foreground">{p.name}</h3>
                  <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{p.description || "No description."}</p>

                {p.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span key={t} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-line">
                        <Tag className="h-3 w-3" /> {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-muted">Progress</span>
                    <span className="font-bold text-foreground">{p.progress}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className={cn("h-full rounded-full", p.progress === 100 ? "bg-emerald-500" : "bg-gradient-brand")} style={{ width: `${p.progress}%` }} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted">{p.tasksDone} of {p.tasksTotal} tasks done</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <div className="flex items-center gap-2">
                    {owner && <Avatar name={owner.name} id={owner.avatarSeed} size="sm" />}
                    <div>
                      <p className="text-xs font-semibold text-foreground">{owner?.name ?? "Unassigned"}</p>
                      <p className={cn("flex items-center gap-1 text-[11px]", overdue ? "font-semibold text-danger" : "text-muted")}>
                        <CalendarDays className="h-3 w-3" /> {overdue ? "Overdue · " : ""}{formatDate(p.dueDate)}
                      </p>
                    </div>
                  </div>
                  {canManage && (
                    <div className="flex gap-1">
                      <button onClick={() => { setEditTarget(p.id); setFormOpen(true); }} aria-label={"Edit " + p.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-brand-soft hover:text-brand">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleteTarget(p.id)} aria-label={"Delete " + p.name} className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form modal */}
      <ProjectFormModal
        key={editTarget ?? "new"}
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditTarget(null); }}
        users={db.users.map((u) => ({ id: u.id, name: u.name }))}
        project={editProject}
        defaultOwner={user.id}
        onSubmit={(input) => {
          const res = editProject
            ? store.updateProject(editProject.id, input)
            : store.addProject({ ...input, progress: Math.round((input.tasksDone / Math.max(1, input.tasksTotal)) * 100) });
          if (res.ok) { toast("success", editProject ? "Project updated" : "Project created"); return true; }
          toast("error", res.error ?? "Failed");
          return false;
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete project?"
        message={deleteProject ? `This permanently deletes "${deleteProject.name}" and its progress data.` : ""}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const res = store.deleteProject(deleteTarget);
          if (res.ok) toast("success", "Project deleted");
          else toast("error", res.error ?? "Failed to delete");
        }}
      />
    </div>
  );
}

function ProjectFormModal({ open, onClose, users, project, defaultOwner, onSubmit }: {
  open: boolean; onClose: () => void;
  users: Array<{ id: string; name: string }>;
  project: Project | null;
  defaultOwner: string;
  onSubmit: (input: { name: string; description: string; status: Project["status"]; progress?: number; tags: string[]; ownerId: string; dueDate: string; tasksTotal: number; tasksDone: number }) => boolean;
}) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [status, setStatus] = useState<Project["status"]>(project?.status ?? "Active");
  const [tags, setTags] = useState(project?.tags.join(", ") ?? "");
  const [ownerId, setOwnerId] = useState(project?.ownerId ?? defaultOwner);
  const [dueDate, setDueDate] = useState(project?.dueDate ?? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [tasksTotal, setTasksTotal] = useState(String(project?.tasksTotal ?? 20));
  const [tasksDone, setTasksDone] = useState(String(project?.tasksDone ?? 0));
  const [error, setError] = useState<string | null>(null);
  const isNew = !project;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsedTags = tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 5);
    const ok = onSubmit({
      name, description, status,
      tags: parsedTags, ownerId, dueDate,
      tasksTotal: Number(tasksTotal) || 1,
      tasksDone: Number(tasksDone) || 0,
    });
    if (ok) onClose();
    else setError("Project name must be at least 3 characters.");
  }

  return (
    <Modal open={open} onClose={onClose} title={isNew ? "Create Project" : "Edit Project"} wide>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="pf-name" className={labelCls}>Project name</label>
          <input id="pf-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="AI Dashboard" className={inputCls + " mt-1.5"} />
        </div>
        <div>
          <label htmlFor="pf-desc" className={labelCls}>Description</label>
          <textarea id="pf-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
            placeholder="What does this project deliver?" className={inputCls + " mt-1.5 resize-none"} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-status" className={labelCls}>Status</label>
            <select id="pf-status" value={status} onChange={(e) => setStatus(e.target.value as Project["status"])} className={inputCls + " mt-1.5 cursor-pointer"}>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Paused">Paused</option>
            </select>
          </div>
          <div>
            <label htmlFor="pf-owner" className={labelCls}>Owner</label>
            <select id="pf-owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={inputCls + " mt-1.5 cursor-pointer"}>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pf-due" className={labelCls}>Due date</label>
            <input id="pf-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls + " mt-1.5"} />
          </div>
          <div>
            <label htmlFor="pf-tags" className={labelCls}>Tags <span className="text-xs text-muted">(comma separated)</span></label>
            <input id="pf-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="AI, Frontend" className={inputCls + " mt-1.5"} />
          </div>
          <div>
            <label htmlFor="pf-total" className={labelCls}>Total tasks</label>
            <input id="pf-total" type="number" min={1} value={tasksTotal} onChange={(e) => setTasksTotal(e.target.value)} className={inputCls + " mt-1.5"} />
          </div>
          <div>
            <label htmlFor="pf-done" className={labelCls}>Tasks done</label>
            <input id="pf-done" type="number" min={0} value={tasksDone} onChange={(e) => setTasksDone(e.target.value)} className={inputCls + " mt-1.5"} />
          </div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2">Cancel</button>
          <button type="submit" className={btnPrimary}>{isNew ? "Create Project" : "Save Changes"}</button>
        </div>
      </form>
    </Modal>
  );
}