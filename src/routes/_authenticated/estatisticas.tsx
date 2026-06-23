import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, StatCard } from "@/components/ui-kit";
import { Progress } from "@/components/ui/progress";
import { Trophy, Flame, BookCheck, Target, History } from "lucide-react";

export const Route = createFileRoute("/_authenticated/estatisticas")({
  ssr: false,
  component: StatsPage,
});

function StatsPage() {
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id;
      if (!uid) return null;

      const [profileRes, attemptsRes, progressRes, totalTopicsRes] = await Promise.all([
        supabase.from("profiles").select("nome, cargo_alvo, share_ranking").eq("id", uid).maybeSingle(),
        supabase
          .from("module_attempts")
          .select("score,passed,excellence,created_at,topic_id,topics(nome,subjects(nome,cargo))")
          .eq("user_id", uid)
          .order("created_at", { ascending: false })
          .limit(20),
        supabase.from("module_progress").select("status,excellence,topic_id,topics(subjects(cargo))").eq("user_id", uid),
        supabase.from("topics").select("id,subjects!inner(cargo)"),
      ]);

      const cargo = profileRes.data?.cargo_alvo ?? "AMBOS";
      const totalModules = (totalTopicsRes.data ?? []).filter((t: any) => {
        const c = t.subjects?.cargo;
        return c === cargo || c === "AMBOS" || cargo === "AMBOS";
      }).length;

      const completed = (progressRes.data ?? []).filter((p) => p.status === "completed");
      const excellence = completed.filter((p) => p.excellence).length;
      const pct = totalModules ? Math.round((completed.length / totalModules) * 100) : 0;

      // Streak: dias consecutivos com >=1 attempt terminando hoje ou ontem
      const days = new Set(
        (attemptsRes.data ?? []).map((a) => a.created_at.slice(0, 10)),
      );
      let streak = 0;
      const today = new Date();
      for (let i = 0; i < 365; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const iso = d.toISOString().slice(0, 10);
        if (days.has(iso)) streak++;
        else if (i > 0) break;
      }

      return {
        profile: profileRes.data,
        attempts: attemptsRes.data ?? [],
        completed: completed.length,
        excellence,
        totalModules,
        pct,
        streak,
      };
    },
  });

  if (!data) {
    return (
      <>
        <PageHeader title="Dashboard" back="/" />
        <div className="px-5 pt-8 text-center text-muted-foreground text-sm">Carregando…</div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Olá, ${data.profile?.nome ?? "estudante"}`} back="/" />
      <div className="px-5 pt-5 space-y-4">
        <div className="hud-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-display uppercase tracking-widest text-neon">
              Progresso Geral
            </span>
            <span className="text-2xl font-display font-bold text-neon">{data.pct}%</span>
          </div>
          <Progress value={data.pct} className="h-3" />
          <div className="text-xs text-muted-foreground">
            {data.completed} de {data.totalModules} módulos concluídos
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Módulos ✅" value={data.completed} accent="neon" icon={<BookCheck className="size-4" />} />
          <StatCard label="🏆 Excelência" value={data.excellence} accent="cyber" icon={<Trophy className="size-4" />} />
          <StatCard label="Sequência" value={`${data.streak}d`} accent="warn" icon={<Flame className="size-4" />} />
          <StatCard label="Tentativas" value={data.attempts.length} accent="cyber" icon={<Target className="size-4" />} />
        </div>

        <div className="hud-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-xs uppercase tracking-widest text-neon flex items-center gap-1">
              <History className="size-3" /> Histórico de Notas
            </h3>
            <Link to="/ranking" className="text-[10px] uppercase tracking-widest text-cyber">
              🏅 Ver Ranking
            </Link>
          </div>
          {data.attempts.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              Nenhuma tentativa ainda. Comece um módulo!
            </p>
          ) : (
            <div className="space-y-2">
              {data.attempts.map((a: any, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-surface-2 border border-border">
                  <div className="text-xl">
                    {a.excellence ? "🏆" : a.passed ? "✅" : "❌"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{a.topics?.nome ?? "—"}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {a.topics?.subjects?.nome ?? ""} · {new Date(a.created_at).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${a.passed ? "text-neon" : "text-destructive"}`}>
                    {Number(a.score).toFixed(0)}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
