import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { StatCard, NeonButton } from "@/components/ui-kit";
import { Flame, BookOpen, Trophy, TrendingUp, Calendar, Play, GraduationCap } from "lucide-react";
import { LogOut } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — IBGE MASTER" },
      { name: "description", content: "Seu HUD de comando para preparação ACS e ACI." },
    ],
  }),
  component: DashboardHome,
});

function DashboardHome() {
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [{ data: profile }, { count: answerCount }, { count: simCount }, { data: plan }, { data: lastDay }] = await Promise.all([
        supabase.from("profiles").select("*").maybeSingle(),
        supabase.from("answers").select("*", { count: "exact", head: true }),
        supabase.from("simulado_attempts").select("*", { count: "exact", head: true }).eq("concluido", true),
        supabase.from("plan_days").select("dia").not("concluido_em", "is", null),
        supabase.from("plan_days").select("dia").not("concluido_em", "is", null).order("dia", { ascending: false }).limit(1).maybeSingle(),
      ]);
      return {
        profile,
        answerCount: answerCount ?? 0,
        simCount: simCount ?? 0,
        diasEstudados: plan?.length ?? 0,
        diaAtual: (lastDay?.dia ?? 0) + 1,
      };
    },
  });

  async function logout() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  const profile = data?.profile;
  const nome = profile?.nome ?? "Recruta";
  const xpProgress = ((profile?.xp ?? 0) % 1000) / 10;

  return (
    <div className="px-5 pt-6">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="size-12 rounded-full border-2 border-neon p-0.5 bg-surface grid place-items-center">
            <span className="font-display font-bold text-neon">{nome[0]?.toUpperCase()}</span>
          </div>
          <div>
            <p className="text-[10px] font-display uppercase tracking-[0.25em] text-neon">IBGE MASTER</p>
            <div className="flex items-center gap-2">
              <span className="font-bold">{nome}</span>
              <span className="bg-cyber-soft text-cyber text-[10px] px-1.5 py-0.5 rounded border border-cyber/30 font-bold">
                LVL {profile?.nivel ?? 1}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/admin" className="size-10 rounded-lg grid place-items-center hud-card hud-card-hover text-cyber text-xs font-bold">
            ADM
          </Link>
          <button onClick={logout} className="size-10 rounded-lg grid place-items-center hud-card hud-card-hover">
            <LogOut className="size-4 text-muted-foreground" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatCard label="Dias Estudados" value={data?.diasEstudados ?? 0} icon={<Calendar className="size-4" />} progress={(data?.diasEstudados ?? 0) / 90 * 100} />
        <StatCard label="Sequência" value={<>🔥 {profile?.streak ?? 0}</>} accent="warn" icon={<Flame className="size-4" />} />
        <StatCard label="Questões" value={data?.answerCount ?? 0} accent="neon" icon={<BookOpen className="size-4" />} />
        <StatCard label="Simulados" value={data?.simCount ?? 0} accent="cyber" icon={<Trophy className="size-4" />} />
      </div>

      <div className="hud-card p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Progresso XP</span>
          <span className="text-[10px] text-neon font-display font-bold">{profile?.xp ?? 0} XP</span>
        </div>
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-neon shadow-[0_0_8px_var(--color-neon)] transition-all" style={{ width: `${xpProgress}%` }} />
        </div>
      </div>

      <Link to="/plano">
        <NeonButton>
          <Play className="size-5 fill-current" />
          Continuar Estudos
        </NeonButton>
      </Link>
      <p className="text-center text-[11px] text-muted-foreground mt-3 mb-6">
        Dia <span className="text-neon font-bold">{data?.diaAtual ?? 1}/90</span> do plano
      </p>

      <h3 className="font-display text-xs text-muted-foreground uppercase tracking-widest mb-3">
        Modos de Preparação
      </h3>
      <div className="space-y-3 mb-6">
        <Link to="/track/$cargo" params={{ cargo: "ACS" }} className="block hud-card hud-card-hover p-4 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 text-6xl font-black text-white/5 italic font-display">ACS</div>
          <div className="relative z-10">
            <h4 className="text-lg font-bold">Agente Supervisor</h4>
            <p className="text-xs text-muted-foreground mb-3">Português, Matemática, Informática Básica</p>
            <div className="flex gap-2">
              <span className="px-2.5 py-1 bg-neon-soft text-neon rounded text-[10px] border border-neon/20 uppercase font-bold">Acessar →</span>
            </div>
          </div>
        </Link>
        <Link to="/track/$cargo" params={{ cargo: "ACI" }} className="block hud-card hud-card-hover p-4 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 text-6xl font-black text-white/5 italic font-display">ACI</div>
          <div className="relative z-10">
            <h4 className="text-lg font-bold text-cyber">Agente de Informática</h4>
            <p className="text-xs text-muted-foreground mb-3">Redes, Linux, Hardware, Cloud, Segurança</p>
            <div className="flex gap-2">
              <span className="px-2.5 py-1 bg-cyber-soft text-cyber rounded text-[10px] border border-cyber/20 uppercase font-bold">Acessar →</span>
            </div>
          </div>
        </Link>
      </div>

      <Link to="/professor" className="block">
        <div className="bg-gradient-to-br from-cyber/20 to-neon-soft p-4 rounded-2xl border border-cyber/30 flex items-center gap-3">
          <div className="size-10 bg-cyber/20 rounded-lg grid place-items-center text-xl shrink-0">
            <GraduationCap className="size-5 text-cyber" />
          </div>
          <div className="flex-1">
            <h5 className="text-sm font-bold">Professor IBGE (IA)</h5>
            <p className="text-[11px] text-muted-foreground">Tire dúvidas, peça resumos e simulados sob medida</p>
          </div>
          <TrendingUp className="size-4 text-cyber" />
        </div>
      </Link>
    </div>
  );
}
