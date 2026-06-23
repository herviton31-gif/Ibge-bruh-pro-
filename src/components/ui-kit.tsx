import { Link } from "@tanstack/react-router";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  right,
  back,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  back?: string;
}) {
  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-xl border-b border-border px-5 py-4 flex items-center gap-3">
      {back && (
        <Link
          to={back}
          className="size-9 rounded-lg grid place-items-center hud-card hud-card-hover text-muted-foreground"
        >
          ←
        </Link>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Zap className="size-3.5 text-neon" />
          <span className="text-[10px] font-display uppercase tracking-[0.25em] text-neon">
            IBGE MASTER
          </span>
        </div>
        <h1 className="text-lg font-bold truncate">{title}</h1>
        {subtitle && (
          <p className="text-[11px] text-muted-foreground truncate">{subtitle}</p>
        )}
      </div>
      {right}
    </header>
  );
}

export function StatCard({
  label,
  value,
  accent = "neon",
  progress,
  icon,
}: {
  label: string;
  value: ReactNode;
  accent?: "neon" | "cyber" | "warn";
  progress?: number;
  icon?: ReactNode;
}) {
  const color =
    accent === "neon"
      ? "text-neon"
      : accent === "cyber"
        ? "text-cyber"
        : "text-warn";
  const bar =
    accent === "neon"
      ? "bg-neon shadow-[0_0_8px_var(--color-neon)]"
      : accent === "cyber"
        ? "bg-cyber shadow-[0_0_8px_var(--color-cyber)]"
        : "bg-warn";
  return (
    <div className="hud-card p-3 relative overflow-hidden">
      <div className="flex items-start justify-between mb-1">
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        {icon && <span className={cn("opacity-60", color)}>{icon}</span>}
      </div>
      <div className={cn("text-2xl font-display font-bold", color)}>{value}</div>
      {typeof progress === "number" && (
        <div className="w-full h-1 bg-white/5 mt-2 rounded-full overflow-hidden">
          <div
            className={cn("h-full transition-all", bar)}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function NeonButton({
  children,
  variant = "neon",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "neon" | "cyber" | "ghost";
}) {
  const base =
    "w-full font-display font-bold uppercase tracking-wider py-4 rounded-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-transform disabled:opacity-50";
  const styles = {
    neon: "bg-neon text-background glow-neon hover:brightness-110",
    cyber:
      "bg-cyber/10 text-cyber border border-cyber/40 hover:bg-cyber/20 glow-cyber",
    ghost:
      "bg-surface text-foreground border border-border hover:border-neon/40",
  };
  return (
    <button className={cn(base, styles[variant], className)} {...rest}>
      {children}
    </button>
  );
}
