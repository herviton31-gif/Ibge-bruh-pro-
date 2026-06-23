import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, NeonButton } from "@/components/ui-kit";
import { z } from "zod";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const search = z.object({
  subjectId: z.string().optional(),
  cargo: z.enum(["ACS", "ACI"]).optional(),
});

export const Route = createFileRoute("/_authenticated/questoes")({
  validateSearch: search,
  component: QuestoesPage,
});

function QuestoesPage() {
  const { subjectId, cargo } = Route.useSearch();
  const qc = useQueryClient();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data: questions } = useQuery({
    queryKey: ["questions", subjectId, cargo],
    queryFn: async () => {
      let q = supabase.from("questions").select("*").limit(50);
      if (subjectId) q = q.eq("subject_id", subjectId);
      if (cargo) q = q.in("cargo", [cargo, "AMBOS"]);
      const { data } = await q;
      return data ?? [];
    },
  });

  const current = questions?.[idx];
  const alternatives = current
    ? (["A", "B", "C", "D", "E"] as const).map((letter) => ({
        letter,
        text: (current as any)[`alt_${letter.toLowerCase()}`] as string | null,
      })).filter((a) => a.text)
    : [];

  async function handleSubmit() {
    if (!current || !selected) return;
    const acertou = selected === current.correta;
    await supabase.from("answers").insert({
      user_id: (await supabase.auth.getUser()).data.user!.id,
      question_id: current.id,
      resposta: selected,
      acertou,
    });
    setSubmitted(true);
    if (acertou) {
      await supabase.rpc;
    }
  }

  function next() {
    setSelected(null);
    setSubmitted(false);
    setIdx((i) => Math.min((questions?.length ?? 1) - 1, i + 1));
  }

  async function favorite() {
    if (!current) return;
    const userId = (await supabase.auth.getUser()).data.user!.id;
    await supabase.from("favorites").upsert({ user_id: userId, question_id: current.id });
    qc.invalidateQueries({ queryKey: ["favorites"] });
  }

  if (!questions) return <div className="p-8 text-center text-muted-foreground">Carregando…</div>;
  if (questions.length === 0)
    return (
      <>
        <PageHeader title="Questões" back="/" />
        <p className="p-8 text-center text-muted-foreground">Nenhuma questão disponível ainda.</p>
      </>
    );
  if (!current) return null;

  return (
    <>
      <PageHeader
        title="Banco de Questões"
        subtitle={`${idx + 1} / ${questions.length}`}
        back="/"
        right={
          <button onClick={favorite} className="size-10 rounded-lg grid place-items-center hud-card">
            <Star className="size-4 text-warn" />
          </button>
        }
      />
      <div className="px-5 pt-5 space-y-4">
        <div className="hud-card p-4">
          <span className="text-[10px] uppercase tracking-widest text-neon font-display">
            {current.cargo} · {current.dificuldade}
          </span>
          <p className="text-sm mt-2 leading-relaxed">{current.enunciado}</p>
        </div>

        <div className="space-y-2">
          {alternatives.map((alt) => {
            const isSelected = selected === alt.letter;
            const isCorrect = submitted && alt.letter === current.correta;
            const isWrong = submitted && isSelected && alt.letter !== current.correta;
            return (
              <button
                key={alt.letter}
                disabled={submitted}
                onClick={() => setSelected(alt.letter)}
                className={cn(
                  "w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-all",
                  isCorrect
                    ? "border-neon bg-neon-soft"
                    : isWrong
                      ? "border-danger bg-destructive/10"
                      : isSelected
                        ? "border-cyber bg-cyber-soft"
                        : "border-border bg-surface hud-card-hover",
                )}
              >
                <span
                  className={cn(
                    "size-7 rounded-lg grid place-items-center text-xs font-display font-bold shrink-0",
                    isCorrect ? "bg-neon text-background" : isWrong ? "bg-danger text-white" : "bg-surface-2",
                  )}
                >
                  {alt.letter}
                </span>
                <span className="text-sm">{alt.text}</span>
              </button>
            );
          })}
        </div>

        {submitted && current.explicacao && (
          <div className="hud-card p-4 border-l-2 border-l-cyber">
            <span className="text-[10px] uppercase tracking-widest text-cyber font-display">Explicação</span>
            <p className="text-xs mt-2 text-muted-foreground leading-relaxed">{current.explicacao}</p>
          </div>
        )}

        {!submitted ? (
          <NeonButton onClick={handleSubmit} disabled={!selected}>
            Confirmar Resposta
          </NeonButton>
        ) : (
          <NeonButton variant="cyber" onClick={next}>
            Próxima Questão →
          </NeonButton>
        )}
      </div>
    </>
  );
}
