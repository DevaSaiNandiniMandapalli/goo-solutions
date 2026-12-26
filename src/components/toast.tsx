import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastKind = "success" | "error" | "info";
interface ToastItem { id: number; kind: ToastKind; message: string }

export function toast(kind: ToastKind, message: string) {
  window.dispatchEvent(new CustomEvent("gs-toast", { detail: { kind, message } }));
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    let n = 0;
    function onToast(e: Event) {
      const { kind, message } = (e as CustomEvent).detail as { kind: ToastKind; message: string };
      const item = { id: ++n, kind, message };
      setItems((prev) => [...prev, item]);
      setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== item.id)), 4200);
    }
    window.addEventListener("gs-toast", onToast);
    return () => window.removeEventListener("gs-toast", onToast);
  }, []);

  const icons = { success: CheckCircle2, error: AlertCircle, info: Info };
  const tones = { success: "text-success", error: "text-danger", info: "text-info" };

  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-xs flex-col gap-2">
      {items.map((t) => {
        const Icon = icons[t.kind];
        return (
          <div key={t.id} className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 shadow-xl animate-fade-up">
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tones[t.kind]}`} />
            <p className="flex-1 text-sm text-foreground">{t.message}</p>
            <button onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))} aria-label="Dismiss" className="text-muted hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}