import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, NeonButton } from "@/components/ui-kit";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  ChevronRight,
  Lock,
  Clock,
  BookOpen,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { ModuleStatusBadge } from "@/components/module-status";

type Stage = "study" | "quiz" | "result";
type Letter = "A" | "B" | "C" | "D" | "E";

type DetailItem = {
  question_id: string;
  enunciado: string;
  chosen: string | null;
  correta: string;
  is_correct: boolean;
  explicacao: string | null;
  alt_a?: string | null;
  alt_b?: string | null;
  alt_c?: string | null;
  alt_d?: string | null;
  alt_e?: string | null;
};

type QuizResult = {
  passed: boolean;
  excellence: boolean;
  score: number;
  correct: number;
  total: number;
  next_topic_id: string | null;
  detail: DetailItem[];
  attempts_count?: number;
  duration_seconds?: number | null;
};

export const Route = createFileRoute("/_authenticated/topic/$id")({
  ssr: false,
  component: TopicPage,
});

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`;
}

function TopicPage() {
  const { id } = useParams({ from: "/_authenticated/topic/$id" });
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["module", id],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id;
      const [topicRes, unlockRes, progRes, questionsRes, isAdminRes] = await Promise.all([
        supabase.from("topics").select("*, subjects(nome,cargo,id)").eq("id", id).maybeSingle(),
        uid ? supabase.rpc("module_is_unlocked", { p_user: uid, p_topic_id: id }) : Promise.resolve({ data: false }),
        uid
          ? supabase.from("module_progress").select("*").eq("user_id", uid).eq("topic_id", id).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase
          .from("questions")
          .select("id,enunciado,alt_a,alt_b,alt_c,alt_d,alt_e,correta,explicacao,dificuldade")
          .eq("topic_id", id),
        uid ? supabase.rpc("has_role", { _user_id: uid, _role: "admin" }) : Promise.resolve({ data: false }),
      ]);
      return {
        topic: topicRes.data,
        unlocked: !!unlockRes.data,
        progress: progRes.data,
        questions: questionsRes.data ?? [],
        isAdmin: !!isAdminRes.data,
      };
    },
  });

  // Mark module as in_progress on visit
  useEffect(() => {
    if (!data?.unlocked || data?.progress) return;
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u?.user?.id) return;
      await supabase
        .from("module_progress")
        .insert({ user_id: u.user.id, topic_id: id, status: "in_progress" })
        .select()
        .maybeSingle();
      qc.invalidateQueries({ queryKey: ["module", id] });
    })();
  }, [data?.unlocked, data?.progress, id, qc]);

  const topic = data?.topic;
  const subject = topic?.subjects as { nome?: string; cargo?: string; id?: string } | null;
  const youtubeId = topic?.video_url?.match(/(?:youtu\.be\/|v=)([\w-]{11})/)?.[1];

  const [stage, setStage] = useState<Stage>("study");
  const [quizSeed, setQuizSeed] = useState(0); // forces a new shuffle on retry
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Letter>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number>(0);

  // IA Resumo
  const [streamed, setStreamed] = useState("");
  const [loadingIA, setLoadingIA] = useState(false);
  // IA Quiz Gen (admin)
  const [gerandoQuiz, setGerandoQuiz] = useState(false);

  // Quiz timer
  useEffect(() => {
    if (stage !== "quiz") return;
    startRef.current = Date.now();
    setElapsed(0);
    const i = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(i);
  }, [stage, quizSeed]);

  const quizQuestions = useMemo(() => {
    if (!data?.questions?.length) return [];
    const shuffled = [...data.questions].sort(() => Math.random() - 0.5);
    const n = Math.min(10, Math.max(5, Math.min(shuffled.length, 10)));
    return shuffled.slice(0, Math.min(n, shuffled.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.questions?.length, quizSeed]);

  if (isLoading) {
    return (
      <>
        <PageHeader title="Carregando…" back="/" />
        <div className="px-5 pt-8 text-center text-muted-foreground text-sm">Carregando módulo…</div>
      </>
    );
  }

  if (!topic) {
    return (
      <>
        <PageHeader title="Módulo" back="/" />
        <div className="px-5 pt-8 text-center text-muted-foreground text-sm">Módulo não encontrado.</div>
      </>
    );
  }

  if (!data?.unlocked) {
    return (
      <>
        <PageHeader title={topic.nome} subtitle={subject?.nome} back="/" />
        <div className="px-5 pt-8 space-y-4">
          <div className="hud-card p-6 text-center space-y-3">
            <Lock className="size-10 mx-auto text-muted-foreground" />
            <h2 className="font-display text-lg">Módulo Bloqueado</h2>
            <p className="text-sm text-muted-foreground">
              Conclua o módulo anterior com nota mínima de <strong className="text-neon">70%</strong> para
              desbloquear este conteúdo.
            </p>
            {subject?.id && (
              <Link to="/subject/$id" params={{ id: subject.id }}>
                <NeonButton>← Voltar para a matéria</NeonButton>
              </Link>
            )}
          </div>
        </div>
      </>
    );
  }

  async function gerarComIA() {
    if (!topic) return;
    setLoadingIA(true);
    setStreamed("");
    try {
      const prompt = `Crie um resumo de estudo COMPLETO, em markdown, sobre "${topic.nome}" — matéria "${subject?.nome}" para o cargo ${subject?.cargo} do IBGE. Use títulos, tabelas, listas, exemplos práticos, pegadinhas de prova e dicas de memorização.`;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [{ id: "1", role: "user", parts: [{ type: "text", text: prompt }] }] }),
      });
      if (!res.ok || !res.body) throw new Error("Falha na IA");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const obj = JSON.parse(payload);
            if (obj.type === "text-delta" && typeof obj.delta === "string") {
              setStreamed((s) => s + obj.delta);
            }
          } catch {
            /* ignore */
          }
        }
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro na IA");
    } finally {
      setLoadingIA(false);
    }
  }

  async function salvarResumo() {
    if (!streamed) return;
    const { error } = await supabase.from("topics").update({ resumo: streamed }).eq("id", id);
    if (error) return toast.error("Sem permissão (somente admin)");
    toast.success("Resumo salvo!");
    qc.invalidateQueries({ queryKey: ["module", id] });
    setStreamed("");
  }

  async function gerarQuizComIA() {
    setGerandoQuiz(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const token = sess.session?.access_token;
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token ?? ""}`,
        },
        body: JSON.stringify({ topicId: id, count: 10 }),
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text || "Falha");
      let info: { inserted?: number } = {};
      try {
        info = JSON.parse(text);
      } catch {
        /* */
      }
      toast.success(`✨ ${info.inserted ?? 0} questões geradas pela IA!`);
      qc.invalidateQueries({ queryKey: ["module", id] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro");
    } finally {
      setGerandoQuiz(false);
    }
  }

  async function submitQuiz() {
    if (quizQuestions.length === 0) return;
    const missing = quizQuestions.filter((q) => !answers[q.id]);
    if (missing.length > 0) {
      toast.error(`Responda todas as ${quizQuestions.length} questões`);
      return;
    }
    setSubmitting(true);
    try {
      const payload = quizQuestions.map((q) => ({ question_id: q.id, chosen: answers[q.id] }));
      const duration = Math.floor((Date.now() - startRef.current) / 1000);
      const { data: r, error } = await supabase.rpc("submit_module_quiz", {
        p_topic_id: id,
        p_answers: payload,
        p_duration_seconds: duration,
      });
      if (error) throw error;
      setResult(r as unknown as QuizResult);
      setStage("result");
      qc.invalidateQueries({ queryKey: ["module", id] });
      qc.invalidateQueries({ queryKey: ["subject", subject?.id] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao enviar");
    } finally {
      setSubmitting(false);
    }
  }

  function tryAgain() {
    setAnswers({});
    setResult(null);
    setCurrentIdx(0);
    setQuizSeed((s) => s + 1);
    setStage("quiz");
  }

  function reviewContent() {
    setStage("study");
    setResult(null);
    setAnswers({});
    setCurrentIdx(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ===== STAGE: RESULT =====
  if (stage === "result" && result) {
    const pct = Number(result.score);
    return (
      <>
        <PageHeader title="Resultado do Quiz" subtitle={topic.nome} back="/" />
        <div className="px-5 pt-5 space-y-4 pb-8">
          <div
            className={`hud-card p-6 text-center space-y-3 ${
              result.passed
                ? result.excellence
                  ? "border-yellow-300/40 bg-yellow-300/5"
                  : "border-neon/40 bg-neon-soft"
                : "border-destructive/40 bg-destructive/5"
            }`}
          >
            <div className="text-6xl">{result.excellence ? "🏆" : result.passed ? "✅" : "❌"}</div>
            <div className="text-4xl font-display font-bold">{pct.toFixed(0)}%</div>
            <div className="text-sm text-muted-foreground">
              📊 Acertos: <strong className="text-foreground">{result.correct}/{result.total}</strong>
              {result.duration_seconds != null && (
                <>
                  {" · "}
                  <Clock className="inline size-3 -mt-0.5" /> {fmtTime(result.duration_seconds)}
                </>
              )}
            </div>
            <div className="text-xs uppercase tracking-widest font-bold">
              {result.excellence
                ? "🏆 Aprovado com excelência!"
                : result.passed
                  ? "✅ Aprovado! Módulo concluído."
                  : "❌ Reprovado — mínimo 70%."}
            </div>
            <p className="text-sm pt-1">
              {result.passed
                ? "Parabéns! Você foi aprovado e pode continuar seus estudos."
                : "Você precisa revisar o conteúdo e refazer o quiz para avançar."}
            </p>
          </div>

          {/* Revisão completa: certas e erradas */}
          <div className="space-y-2">
            <h3 className="font-display text-xs uppercase tracking-widest text-cyber">
              📚 Revisão Detalhada
            </h3>
            {result.detail.map((d, i) => (
              <div
                key={d.question_id}
                className={`hud-card p-3 ${
                  d.is_correct ? "border-neon/30" : "border-destructive/30"
                }`}
              >
                <div className="flex items-start gap-2 mb-2">
                  <span className="text-lg">{d.is_correct ? "✅" : "❌"}</span>
                  <div className="flex-1">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                      Questão {i + 1}
                    </div>
                    <div className="text-sm font-medium">{d.enunciado}</div>
                  </div>
                </div>
                <div className="space-y-1 text-xs pl-7">
                  {(["A", "B", "C", "D", "E"] as const).map((L) => {
                    const txt = (d as any)[`alt_${L.toLowerCase()}`];
                    if (!txt) return null;
                    const isCorr = d.correta === L;
                    const isChosen = d.chosen === L;
                    return (
                      <div
                        key={L}
                        className={`flex gap-2 p-1.5 rounded ${
                          isCorr
                            ? "bg-neon-soft text-neon"
                            : isChosen
                              ? "bg-destructive/10 text-destructive"
                              : "text-muted-foreground"
                        }`}
                      >
                        <span className="font-bold">{L}.</span>
                        <span className="flex-1">{txt}</span>
                        {isCorr && <CheckCircle2 className="size-3.5 shrink-0" />}
                        {isChosen && !isCorr && <XCircle className="size-3.5 shrink-0" />}
                      </div>
                    );
                  })}
                  {d.explicacao && (
                    <div className="mt-2 p-2 rounded bg-surface-2 border-l-2 border-cyber">
                      <span className="text-[10px] uppercase tracking-widest text-cyber font-bold">
                        💡 Explicação
                      </span>
                      <p className="text-muted-foreground mt-1">{d.explicacao}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Ações */}
          <div className="grid grid-cols-1 gap-2 sticky bottom-3">
            {result.passed && result.next_topic_id && (
              <button
                onClick={() => {
                  setStage("study");
                  setResult(null);
                  setAnswers({});
                  navigate({ to: "/topic/$id", params: { id: result.next_topic_id! } });
                }}
                className="w-full py-3 rounded-xl bg-neon text-background font-bold uppercase text-sm tracking-widest flex items-center justify-center gap-2 shadow-lg"
              >
                ➡️ Próximo Módulo <ChevronRight className="size-4" />
              </button>
            )}
            {result.passed && !result.next_topic_id && (
              <div className="hud-card p-3 text-center text-sm">
                🎉 Você concluiu todos os módulos desta matéria!
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={reviewContent}
                className="py-3 rounded-xl border border-cyber/40 bg-cyber-soft text-cyber font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2"
              >
                <BookOpen className="size-4" /> Revisar Conteúdo
              </button>
              <button
                onClick={tryAgain}
                className="py-3 rounded-xl border border-warn/40 bg-warn/10 text-warn font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2"
              >
                <RotateCcw className="size-4" /> Refazer Quiz
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ===== STAGE: QUIZ (one question at a time) =====
  if (stage === "quiz") {
    const q = quizQuestions[currentIdx];
    if (!q) {
      return (
        <>
          <PageHeader title="Quiz" back="/" />
          <p className="p-8 text-center text-sm text-muted-foreground">Nenhuma questão disponível.</p>
        </>
      );
    }
    const total = quizQuestions.length;
    const answered = Object.keys(answers).length;
    const progressPct = ((currentIdx + 1) / total) * 100;
    const isLast = currentIdx === total - 1;

    return (
      <>
        <PageHeader title="Questionário" subtitle={topic.nome} back="/" />
        <div className="px-5 pt-5 space-y-4 pb-8">
          {/* Progress + timer */}
          <div className="hud-card p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest font-bold">
              <span className="text-neon">Pergunta {currentIdx + 1} de {total}</span>
              <span className="text-cyber flex items-center gap-1">
                <Clock className="size-3" /> {fmtTime(elapsed)}
              </span>
            </div>
            <Progress value={progressPct} className="h-2" />
            <div className="text-[10px] text-muted-foreground">
              {answered}/{total} respondidas · 70% para aprovar
            </div>
          </div>

          {/* Question */}
          <div className="hud-card p-4 space-y-3">
            <div className="text-sm font-medium leading-relaxed">{q.enunciado}</div>
            <div className="space-y-2">
              {(["A", "B", "C", "D", "E"] as Letter[]).map((letter) => {
                const txt = (q as any)[`alt_${letter.toLowerCase()}`] as string | null;
                if (!txt) return null;
                const selected = answers[q.id] === letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => setAnswers((s) => ({ ...s, [q.id]: letter }))}
                    className={`w-full text-left p-3 rounded-lg border text-sm flex gap-3 transition-colors ${
                      selected
                        ? "border-neon bg-neon-soft text-foreground"
                        : "border-border bg-surface hover:border-neon/40"
                    }`}
                  >
                    <span
                      className={`shrink-0 size-7 rounded-md grid place-items-center text-xs font-bold ${
                        selected ? "bg-neon text-background" : "bg-white/5"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1">{txt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nav */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="py-3 rounded-xl border border-border text-xs uppercase tracking-widest font-bold disabled:opacity-40"
            >
              ← Anterior
            </button>
            {!isLast ? (
              <button
                onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
                disabled={!answers[q.id]}
                className="py-3 rounded-xl bg-cyber text-background text-xs uppercase tracking-widest font-bold disabled:opacity-40 flex items-center justify-center gap-1"
              >
                Próxima <ChevronRight className="size-4" />
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                disabled={submitting || answered < total}
                className="py-3 rounded-xl bg-neon text-background text-xs uppercase tracking-widest font-bold disabled:opacity-40"
              >
                {submitting ? "Enviando…" : "✅ Finalizar"}
              </button>
            )}
          </div>

          {/* Question pills */}
          <div className="flex flex-wrap gap-1.5">
            {quizQuestions.map((qq, idx) => {
              const done = !!answers[qq.id];
              const isCur = idx === currentIdx;
              return (
                <button
                  key={qq.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`size-7 rounded-md text-[10px] font-bold border transition-colors ${
                    isCur
                      ? "bg-neon text-background border-neon"
                      : done
                        ? "bg-cyber-soft text-cyber border-cyber/40"
                        : "bg-surface border-border text-muted-foreground"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setStage("study")}
            className="w-full py-2 text-xs uppercase tracking-widest text-muted-foreground"
          >
            ← Voltar ao conteúdo
          </button>
        </div>
      </>
    );
  }

  // ===== STAGE: STUDY =====
  const currentStatus = data?.progress?.status ?? null;
  const completed = currentStatus === "completed";
  return (
    <>
      <PageHeader
        title={topic.nome}
        subtitle={subject?.nome}
        back="/"
        right={
          <ModuleStatusBadge
            status={
              completed
                ? data?.progress?.excellence
                  ? "excellence"
                  : "completed"
                : currentStatus === "in_progress"
                  ? "in_progress"
                  : "available"
            }
          />
        }
      />
      <div className="px-5 pt-5 space-y-4">
        <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          <span className="text-neon">📖 Conteúdo</span>
          <span>→</span>
          <span>🎥 Vídeo</span>
          <span>→</span>
          <span>📝 Resumo</span>
          <span>→</span>
          <span>✍️ Quiz</span>
        </div>

        {youtubeId && (
          <div className="aspect-video rounded-xl overflow-hidden border border-border bg-surface">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}`}
              className="w-full h-full"
              allowFullScreen
              title={topic.nome}
            />
          </div>
        )}

        {topic.conteudo && (
          <div className="hud-card p-5">
            <h3 className="font-display text-xs uppercase tracking-widest text-cyber mb-3">Conteúdo</h3>
            <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed prose-headings:text-cyber">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{topic.conteudo}</ReactMarkdown>
            </div>
          </div>
        )}

        <div className="hud-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-xs uppercase tracking-widest text-neon">Resumo</h3>
            {data.isAdmin && (
              <button
                onClick={gerarComIA}
                disabled={loadingIA}
                className="text-[10px] font-bold uppercase tracking-widest text-cyber hover:text-neon flex items-center gap-1 disabled:opacity-50"
              >
                <Sparkles className="size-3" />
                {loadingIA ? "Gerando…" : "Gerar com IA"}
              </button>
            )}
          </div>
          {streamed ? (
            <>
              <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed prose-headings:text-neon prose-strong:text-cyber prose-table:text-xs">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamed}</ReactMarkdown>
              </div>
              <div className="mt-3 flex gap-2">
                <NeonButton onClick={salvarResumo}>💾 Salvar como oficial (admin)</NeonButton>
              </div>
            </>
          ) : topic.resumo ? (
            <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed prose-headings:text-neon prose-strong:text-cyber prose-table:text-xs">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{topic.resumo}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {data.isAdmin ? (
                <>Resumo em breve. Clique em <strong>Gerar com IA</strong>.</>
              ) : (
                "Resumo em breve."
              )}
            </p>
          )}
        </div>

        {/* CTA Quiz */}
        <div className="hud-card p-5 border-neon/40 bg-neon-soft/50 space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="size-5 text-neon" />
            <h3 className="font-display uppercase tracking-widest text-sm">Questionário do Módulo</h3>
          </div>
          {data.questions.length === 0 ? (
            <>
              {completed ? (
                <p className="text-xs text-neon">✅ Módulo concluído!</p>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">
                    Este módulo ainda não tem questionário.
                    {data.isAdmin
                      ? " Gere com IA ou marque como concluído."
                      : " Marque como concluído para liberar o próximo."}
                  </p>
                  <div className="flex flex-col gap-2">
                    {data.isAdmin && (
                      <button
                        onClick={gerarQuizComIA}
                        disabled={gerandoQuiz}
                        className="py-3 rounded-xl bg-cyber text-background font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Wand2 className="size-4" />
                        {gerandoQuiz ? "Gerando quiz…" : "Gerar quiz com IA"}
                      </button>
                    )}
                    <NeonButton
                      onClick={async () => {
                        const { data: r, error } = await supabase.rpc("complete_module_no_quiz", { p_topic_id: id });
                        if (error) return toast.error(error.message);
                        toast.success("Módulo concluído!");
                        qc.invalidateQueries({ queryKey: ["module", id] });
                        qc.invalidateQueries({ queryKey: ["subject", subject?.id] });
                        qc.invalidateQueries({ queryKey: ["dashboard"] });
                        const next = (r as { next_topic_id?: string } | null)?.next_topic_id;
                        if (next) navigate({ to: "/topic/$id", params: { id: next } });
                        else if (subject?.id) navigate({ to: "/subject/$id", params: { id: subject.id } });
                      }}
                    >
                      ✅ Concluir Módulo
                    </NeonButton>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <p className="text-xs text-muted-foreground">
                {Math.min(10, Math.max(5, data.questions.length))} questões objetivas · cada uma vale 1 ponto · acerte
                pelo menos <strong className="text-neon">70%</strong> para concluir e desbloquear o próximo.
              </p>
              <NeonButton
                onClick={() => {
                  setAnswers({});
                  setCurrentIdx(0);
                  setQuizSeed((s) => s + 1);
                  setStage("quiz");
                }}
              >
                {completed ? "🔄 Refazer Questionário" : "▶️ Iniciar Questionário"}
              </NeonButton>
              {data.isAdmin && (
                <button
                  onClick={gerarQuizComIA}
                  disabled={gerandoQuiz}
                  className="w-full py-2 text-[10px] font-bold uppercase tracking-widest text-cyber hover:text-neon flex items-center justify-center gap-1 disabled:opacity-50"
                >
                  <Wand2 className="size-3" />
                  {gerandoQuiz ? "Gerando mais questões…" : "+ Gerar mais questões com IA"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
