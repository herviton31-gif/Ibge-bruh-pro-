import { cn } from "@/lib/utils";

export type ModuleStatus = "locked" | "in_progress" | "completed" | "excellence" | "available";

export function moduleStatusFrom(opts: {
  unlocked: boolean;
  status?: "in_progress" | "completed" | null;
  excellence?: boolean;
}): ModuleStatus {
  if (!opts.unlocked) return "locked";
  if (opts.status === "completed") return opts.excellence ? "excellence" : "completed";
  if (opts.status === "in_progress") return "in_progress";
  return "available";
}

const MAP: Record<ModuleStatus, { icon: string; label: string; cls: string }> = {
  locked:      { icon: "🔒", label: "Bloqueado",          cls: "text-muted-foreground bg-white/5 border-white/10" },
  available:   { icon: "📘", label: "Disponível",         cls: "text-cyber bg-cyber-soft border-cyber/30" },
  in_progress: { icon: "📖", label: "Em andamento",       cls: "text-warn bg-warn/10 border-warn/30" },
  completed:   { icon: "✅", label: "Concluído",          cls: "text-neon bg-neon-soft border-neon/30" },
  excellence:  { icon: "🏆", label: "Excelência (90%+)",  cls: "text-yellow-300 bg-yellow-300/10 border-yellow-300/30" },
};

export function ModuleStatusBadge({ status, className }: { status: ModuleStatus; className?: string }) {
  const m = MAP[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-widest",
        m.cls,
        className,
      )}
    >
      <span>{m.icon}</span>
      <span>{m.label}</span>
    </span>
  );
}

export function ModuleStatusIcon({ status }: { status: ModuleStatus }) {
  return <span aria-label={MAP[status].label} title={MAP[status].label}>{MAP[status].icon}</span>;
}
