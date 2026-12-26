import { useState } from "react";
import { LifeBuoy, ChevronDown, Mail, MessageSquare, BookOpen, ShieldQuestion } from "lucide-react";
import { PageHeader, inputCls } from "@/components/ui";
import { toast } from "@/components/toast";
import { cn } from "@/lib/utils";

const FAQ = [
  { q: "How do I add a new user?", a: "Go to Users → Add User. Fill in name, email, role and an initial password (or leave it blank to use the default demo password). The user appears immediately in the table and in workspace activity." },
  { q: "How is my data stored?", a: "This build keeps everything in your browser's localStorage — users, projects, activity and settings. Nothing leaves your device. When a backend is connected, this will move to a real database with accounts." },
  { q: "How do project progress and status work?", a: "Progress is computed from tasks done ÷ total tasks. When progress reaches 100% on an Active project, it's automatically marked Completed. You can also set status manually." },
  { q: "Can I customise the accent colour?", a: "Yes — Settings → Appearance lets you switch between Vivid Red, Rose and Orange. The whole UI, including charts, follows your choice instantly." },
  { q: "What do roles allow?", a: "Admins manage users and projects. Members can manage projects. Viewers have read-only access. Role changes take effect on the user's next page load." },
  { q: "How do I reset the demo data?", a: "Settings → Account & Security → Reset Demo Data (Admin only), or the button in the sidebar storage card. It restores the original seed dataset." },
];

export default function Help() {
  const [open, setOpen] = useState<number | null>(0);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (subject.trim().length < 3 || message.trim().length < 10) {
      toast("error", "Please add a subject (3+ chars) and describe your issue (10+ chars).");
      return;
    }
    toast("success", "Support request noted — the team will follow up by email.");
    setSubject("");
    setMessage("");
  }

  return (
    <div>
      <PageHeader title="Help & Support" subtitle="Answers to common questions and a direct line to the team" />

      <div className="grid gap-4 sm:grid-cols-3">
        <a href="mailto:support@goosolutions.io?subject=G∞%20Solutions%20Support" className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/15"><Mail className="h-5 w-5" /></span>
          <p className="mt-3 font-display text-sm font-bold text-foreground">Email Support</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">support@goosolutions.io — we reply within one business day.</p>
        </a>
        <div className="card p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/15"><MessageSquare className="h-5 w-5" /></span>
          <p className="mt-3 font-display text-sm font-bold text-foreground">Live Chat</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">Coming soon — the in-app chat widget is planned for the next release.</p>
        </div>
        <div className="card p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/15"><BookOpen className="h-5 w-5" /></span>
          <p className="mt-3 font-display text-sm font-bold text-foreground">Documentation</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">Browse the FAQ below for quick answers to common questions.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* FAQ */}
        <div className="card p-6 animate-fade-up">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
            <ShieldQuestion className="h-5 w-5 text-brand" /> Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-line">
            {FAQ.map((f, i) => (
              <div key={i}>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-3 py-3.5 text-left">
                  <span className="text-sm font-semibold text-foreground">{f.q}</span>
                  <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform", open === i && "rotate-180")} />
                </button>
                {open === i && <p className="pb-4 text-sm leading-relaxed text-muted">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Contact form */}
        <form onSubmit={submit} className="card h-fit space-y-4 p-6 animate-fade-up">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
            <LifeBuoy className="h-5 w-5 text-brand" /> Send us a message
          </h2>
          <div>
            <label htmlFor="hs-subject" className="block text-sm font-medium text-foreground">Subject</label>
            <input id="hs-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Briefly describe your question" className={inputCls + " mt-1.5"} />
          </div>
          <div>
            <label htmlFor="hs-message" className="block text-sm font-medium text-foreground">Message</label>
            <textarea id="hs-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} placeholder="Share the details — what were you trying to do?" className={inputCls + " mt-1.5 resize-none"} />
          </div>
          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-strong">
            <Mail className="h-4 w-4" /> Send Message
          </button>
          <p className="text-center text-xs text-muted">This sends your note to the team email once the backend is connected.</p>
        </form>
      </div>
    </div>
  );
}