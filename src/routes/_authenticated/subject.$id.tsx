import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, NeonButton } from "@/components/ui-kit";
import { Progress } from "@/components/ui/progress";
import { ListChecks, ChevronRight } from "lucide-react";
import { ModuleStatusBadge, moduleStatusFrom } from "@/components/module-status";

export const Route = createFileRoute("/_authenticated/subject/$id")({
  ssr: false,
  component: SubjectPage,
});

function SubjectPage() {
  const { id } = useParams({ from: "/_authenticated/subject/$id" });
  const { data } = useQuery({
    queryKey: ["subject", id],
    queryFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      const uid = user?.user?.id;
      const [{ data: subject }, { data: topics }, { data: progress }] = await Promise.all([
        supabase.from("subjects").select("*").eq("id", id).maybeSingle(),
        supabase.from("topics").select("*").eq("subject_id", id).order("ordem"),
        uid
          ? supabase.from("module_progress").select("topic_id,status,excellence,best_score").eq("user_id", uid)
          : Promise.resolve({ data: [] as Array<{ topic_id: string; status: "in_progress" | "completed"; excellence: boolean; best_score: number }> }),
      ]);
      const pmap = new Map((progress ?? []).map((p) => [p.topic_id, p]));
      const list = (topics ?? []).map((t, i, arr) => {
        const prev = i === 0 ? null : arr[i - 1];
        const prevDone = !prev || pmap.get(prev.id)?.status === "completed";
        const cur = pmap.get(t.id);
        return {
          ...t,
          progress: cur ?? null,
          unlocked: i === 0 || prevDone,
        };
      });
      const completed = list.filter((t) => t.progress?.status === "completed").length;
      return {
        subject,
        topics: list,
        completed,
        total: list.length,
        pct: list.length ? Math.round((completed / list.length) * 100) : 0,
      };
    },
  });

  return (
    <>
      <PageHeader title={data?.subject?.nome ?? "Matéria"} subtitle={data?.subject?.cargo} back="/" />
      <div className="px-5 pt-5 space-y-4">
        {data && data.total > 0 && (
          <div className="hud-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-display uppercase tracking-widest text-neon">
                Progresso da Matéria
              </span>
              <span className="text-xs font-bold">
                {data.completed} / {data.total} ({data.pct}%)
              </span>
            </div>
            <Progress value={data.pct} className="h-2" />
          </div>
        )}

        {data?.topics.map((t, i) => {
          const status = moduleStatusFrom({
            unlocked: t.unlocked,
            status: (t.progress?.status as "in_progress" | "completed" | undefined) ?? null,
            excellence: t.progress?.excellence ?? false,
          });
          const locked = status === "locked";
          return (
            <div key={t.id} className="hud-card p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-muted-foreground font-display uppercase tracking-widest">
                    Módulo {i + 1}
                  </div>
                  <h3 className="font-bold">{t.nome}</h3>
                </div>
                <ModuleStatusBadge status={status} />
              </div>
              {t.resumo && (
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{t.resumo}</p>
              )}
              {t.progress?.best_score ? (
                <div className="text-[10px] text-cyber mb-2">
                  Melhor nota: {Number(t.progress.best_score).toFixed(0)}%
                </div>
              ) : null}
              {locked ? (
                <button
                  disabled
                  className="w-full text-[11px] font-bold uppercase tracking-wide py-2 rounded-lg bg-white/5 text-muted-foreground border border-white/10 flex items-center justify-center gap-1.5"
                >
                  🔒 Conclua o módulo anterior
                </button>
              ) : (
                <Link to="/topic/$id" params={{ id: t.id }}>
                  <button className="w-full text-[11px] font-bold uppercase tracking-wide py-2 rounded-lg bg-neon-soft text-neon border border-neon/30 flex items-center justify-center gap-1.5">
                    {t.progress?.status === "completed" ? "Revisar módulo" : "Iniciar módulo"}
                    <ChevronRight className="size-3.5" />
                  </button>
                </Link>
              )}
            </div>
          );
        })}

        {data?.topics.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-12">Nenhum assunto ainda.</p>
        )}

        <Link to="/questoes" search={{ subjectId: id }}>
          <NeonButton variant="cyber">
            <ListChecks className="size-5" /> Praticar Questões Avulsas
          </NeonButton>
        </Link>
      </div>
    </>
  );
}
