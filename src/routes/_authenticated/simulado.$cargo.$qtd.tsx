import { createFileRoute, useParams, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, NeonButton } from "@/components/ui-kit";
import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/simulado/$cargo/$qtd")({
  component: SimuladoTake,
});

function SimuladoTake() {
  const { cargo, qtd } = useParams({ from: "/_authenticated/simulado/$cargo/$qtd" });
  const navigate = useNavigate();
  const qtdN = Number(qtd);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [idx, setIdx] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [finished, setFinished] = useState(false);

  const { data: questions } = useQuery({
    queryKey: ["sim", cargo, qtdN],
    queryFn: async () => {
      const { data } = await supabase
        .from("questions")
        .select("*")
        .in("cargo", [cargo.toUpperCase(), "AMBOS"])
        .limit(qtdN);
      return (data ?? []).sort(() => Math.random() - 0.5);
    },
  });

  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [finished]);

  const current = questions?.[idx];
  const acertos = useMemo(() => {
    if (!questions) return 0;
    return questions.reduce((acc, q) => acc + (answers[q.id] === q.correta ? 1 : 0), 0);
  }, [answers, questions]);

  async function finish() {
    if (!questions) return;
    setFinished(true);
    const userId = (await supabase.auth.getUser()).data.user!.id;
    await supabase.from("simulado_attempts").insert({
      user_id: userId,
      cargo: cargo.toUpperCase() as any,
      total_questoes: questions.length,
      acertos,
      tempo_segundos: seconds,
      concluido: true,
      detalhes: answers,
    });
  }

  if (!questions) return <div className="p-8 text-center text-muted-foreground">Carregando…</div>;
  if (questions.length === 0) return (
    <><PageHeader title="Simulado" back="/simulados" /><p className="p-8 text-center text-muted-foreground">Sem questões suficientes.</p></>
  );

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  if (finished) {
    const pct = Math.round((acertos / questions.length) * 100);
    return (
      <>
        <PageHeader title="Resultado" back="/simulados" />
        <div className="px-5 pt-8 text-center">
          <div className="hud-card p-8">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Aproveitamento</p>
            <p className="text-6xl font-display font-bold text-neon text-glow-neon my-3">{pct}%</p>
            <p className="text-sm text-muted-foreground">{acertos} de {questions.length} acertos</p>
            <p className="text-xs text-cyber mt-2 font-display">⏱ {mm}:{ss}</p>
          </div>
          <NeonButton className="mt-6" onClick={() => navigate({ to: "/simulados" })}>Voltar aos Simulados</NeonButton>
        </div>
      </>
    );
  }

  if (!current) return null;
  const alts = (["A","B","C","D","E"] as const).map(l => ({ l, t: (current as any)[`alt_${l.toLowerCase()}`] })).filter(a => a.t);

  return (
    <>
      <PageHeader
        title={`Simulado ${cargo.toUpperCase()}`}
        subtitle={`${idx + 1} / ${questions.length}`}
        back="/simulados"
        right={
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hud-card font-display text-xs text-cyber">
            <Clock className="size-3.5" /> {mm}:{ss}
          </div>
        }
      />
      <div className="px-5 pt-5 space-y-4">
        <div className="hud-card p-4">
          <p className="text-sm leading-relaxed">{current.enunciado}</p>
        </div>
        <div className="space-y-2">
          {alts.map(a => {
            const sel = answers[current.id] === a.l;
            return (
              <button
                key={a.l}
                onClick={() => setAnswers({ ...answers, [current.id]: a.l })}
                className={cn(
                  "w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-all",
                  sel ? "border-cyber bg-cyber-soft" : "border-border bg-surface hud-card-hover",
                )}
              >
                <span className={cn("size-7 rounded-lg grid place-items-center text-xs font-display font-bold shrink-0", sel ? "bg-cyber text-background" : "bg-surface-2")}>{a.l}</span>
                <span className="text-sm">{a.t}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIdx(i => Math.max(0, i - 1))} className="flex-1 py-3 rounded-xl border border-border text-sm font-bold">← Anterior</button>
          {idx < questions.length - 1 ? (
            <button onClick={() => setIdx(i => i + 1)} className="flex-1 py-3 rounded-xl bg-cyber-soft border border-cyber/30 text-cyber text-sm font-bold">Próxima →</button>
          ) : (
            <NeonButton className="flex-1 py-3" onClick={finish}>Finalizar</NeonButton>
          )}
        </div>
      </div>
    </>
  );
}
