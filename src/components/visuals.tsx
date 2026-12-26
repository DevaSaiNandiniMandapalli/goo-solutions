import { useId } from "react";
import { cn } from "@/lib/utils";

/** Futuristic red digital globe — pure SVG, scales crisply at any size. */
export function RedGlobe({ className }: { className?: string }) {
  const id = useId().replace(/[:]/g, "");
  const g = "gg-" + id, p = "gp-" + id, c = "gc-" + id;
  return (
    <div className={cn("pointer-events-none", className)}>
      <div className="absolute inset-[12%] rounded-full bg-brand/30 blur-3xl" aria-hidden />
      <svg viewBox="0 0 100 100" className="relative h-full w-full drop-shadow-[0_0_35px_rgba(242,13,24,0.55)]" aria-hidden>
        <defs>
          <radialGradient id={g} cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#ff5560" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#b3121f" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#170306" stopOpacity="0.95" />
          </radialGradient>
          <pattern id={p} width="3.6" height="3.6" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.5" fill="#ff6a74" />
          </pattern>
          <clipPath id={c}><circle cx="50" cy="50" r="44" /></clipPath>
        </defs>
        <circle cx="50" cy="50" r="44" fill={`url(#${g})`} />
        <g clipPath={`url(#${c})`}>
          <circle cx="50" cy="50" r="44" fill={`url(#${p})`} opacity="0.45" />
          <ellipse cx="50" cy="50" rx="30" ry="44" fill="none" stroke="#ff7a83" strokeOpacity="0.28" strokeWidth="0.5" />
          <ellipse cx="50" cy="50" rx="15" ry="44" fill="none" stroke="#ff7a83" strokeOpacity="0.22" strokeWidth="0.5" />
          <ellipse cx="50" cy="50" rx="44" ry="30" fill="none" stroke="#ff7a83" strokeOpacity="0.22" strokeWidth="0.5" />
          <ellipse cx="50" cy="50" rx="44" ry="15" fill="none" stroke="#ff7a83" strokeOpacity="0.18" strokeWidth="0.5" />
          <line x1="6" y1="50" x2="94" y2="50" stroke="#ff7a83" strokeOpacity="0.25" strokeWidth="0.5" />
          <line x1="50" y1="6" x2="50" y2="94" stroke="#ff7a83" strokeOpacity="0.18" strokeWidth="0.5" />
        </g>
        <circle cx="50" cy="50" r="44" fill="none" stroke="#ff5560" strokeOpacity="0.55" strokeWidth="0.8" />
        <circle cx="35" cy="32" r="1.4" fill="#ff8b93" />
        <circle cx="66" cy="60" r="1.1" fill="#ff8b93" opacity="0.8" />
        <circle cx="58" cy="26" r="0.9" fill="#ff8b93" opacity="0.7" />
      </svg>
    </div>
  );
}

/** Glassy dark orb with the glowing G∞ emblem inside — the promo-card signature. */
export function OrbEmblem({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none relative flex items-center justify-center rounded-full", className)} aria-hidden>
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle at 32% 26%, rgba(255,90,100,0.4), rgba(120,10,20,0.28) 45%, rgba(6,5,8,0.95) 78%)",
          boxShadow: "inset 0 0 34px rgba(0,0,0,0.85), inset 0 2px 8px rgba(255,255,255,0.18), inset 0 -6px 14px rgba(242,13,24,0.25), 0 0 60px rgba(242,13,24,0.45)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/goo-mark.png" alt="" className="relative h-[46%] w-auto drop-shadow-[0_0_18px_rgba(242,13,24,0.85)]" />
    </div>
  );
}