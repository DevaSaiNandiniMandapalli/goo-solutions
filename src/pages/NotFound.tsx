import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-up">
      <p className="font-display text-[88px] font-extrabold leading-none text-gradient">404</p>
      <h1 className="mt-3 font-display text-xl font-bold text-foreground">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">The page you're looking for doesn't exist or may have been moved.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong">
          <Home className="h-4 w-4" /> Go to Dashboard
        </Link>
        <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2">
          <ArrowLeft className="h-4 w-4" /> Go Back
        </button>
      </div>
    </div>
  );
}
