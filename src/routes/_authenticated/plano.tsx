import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/ui-kit";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/plano")({
  component: PlanoPage,
});

const tasks = [
  { key: "portugues", label: "Português" },
  { key: "matematica", label: "Matemática" },
  { key: "informatica", label: "Informática" },
  { key: "questoes", label: "Resolveu questões" },
  { key: "videoaula", label: "Assistiu videoaula" },
] as const;

function PlanoPage() {
  const qc = useQueryClient();
  const { data: days } = useQuery({
    queryKey: ["plan"],
    queryFn: async () => {
      const { data } = await supabase.from("plan_days").select("*").order("dia");
      return data ?? [];
    },
  });

  const byDia = new Map((days ?? []).map((d) => [d.dia, d]));

  async function toggle(dia: number, key: string, current: boolean) {
    const userId = (await supabase.auth.getUser()).data.user!.id;
    const existing = byDia.get(dia);
    const next = { ...(existing ?? { dia, user_id: userId }), [key]: !current } as any;
    const allDone = tasks.every((t) => next[t.key]);
    next.concluido_em = allDone ? new Date().toISOString() : null;
    if (existing) {
      await supabase.from("plan_days").update(next).eq("id", existing.id);
    } else {
      await supabase.from("plan_days").insert({ user_id: userId, dia, [key]: true } as any);
    }
    qc.invalidateQueries({ queryKey: ["plan"] });
  }

  return (
    <>
      <PageHeader title="Plano 90 Dias" subtitle="Missão diária" back="/" />
      <div className="px-5 pt-5">
        <div className="grid grid-cols-10 gap-1 mb-6">
          {Array.from({ length: 90 }, (_, i) => i + 1).map((d) => {
            const day = byDia.get(d);
            const done = !!day?.concluido_em;
            return (
              <a
                key={d}
                href={`#day-${d}`}
                className={cn(
                  "aspect-square rounded-md grid place-items-center text-[9px] font-display font-bold border",
                  done
                    ? "bg-neon text-background border-neon glow-neon"
                    : day
                      ? "bg-cyber-soft text-cyber border-cyber/30"
                      : "bg-surface text-muted-foreground border-border",
                )}
              >
                {d}
              </a>
            );
          })}
        </div>

        <div className="space-y-3">
          {Array.from({ length: 90 }, (_, i) => i + 1).map((d) => {
            const day = byDia.get(d);
            return (
              <div key={d} id={`day-${d}`} className="hud-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display font-bold">DIA {String(d).padStart(2, "0")}</span>
                  {day?.concluido_em && (
                    <span className="text-[10px] text-neon font-bold uppercase">Concluído</span>
                  )}
                </div>
                <div className="space-y-2">
                  {tasks.map((t) => {
                    const checked = !!(day as any)?.[t.key];
                    return (
                      <button
                        key={t.key}
                        onClick={() => toggle(d, t.key, checked)}
                        className="w-full flex items-center gap-3 text-left text-sm"
                      >
                        <span
                          className={cn(
                            "size-5 rounded border grid place-items-center",
                            checked ? "bg-neon border-neon" : "border-border",
                          )}
                        >
                          {checked && <Check className="size-3 text-background" />}
                        </span>
                        <span className={cn(checked && "line-through text-muted-foreground")}>
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }).slice(0, 10)}
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-6">
          Exibindo os 10 primeiros dias. Role o calendário acima para ver todos.
        </p>
      </div>
    </>
  );
}
