import { createFileRoute } from "@tanstack/react-router";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { generateText } from "ai";
import { createClient } from "@supabase/supabase-js";

type GenQuestion = {
  enunciado: string;
  alt_a: string;
  alt_b: string;
  alt_c: string;
  alt_d: string;
  correta: "A" | "B" | "C" | "D";
  explicacao: string;
};

export const Route = createFileRoute("/api/generate-quiz")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        const auth = request.headers.get("authorization") ?? "";
        const token = auth.replace(/^Bearer\s+/i, "");
        if (!token) return new Response("Unauthorized", { status: 401 });

        const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
        });
        const { data: userRes } = await sb.auth.getUser(token);
        const userId = userRes?.user?.id;
        if (!userId) return new Response("Unauthorized", { status: 401 });
        const { data: isAdmin } = await sb.rpc("has_role", { _user_id: userId, _role: "admin" });
        if (!isAdmin) return new Response("Forbidden — only admin", { status: 403 });

        const { topicId, count = 10 } = (await request.json()) as { topicId: string; count?: number };
        const { data: topic } = await sb
          .from("topics")
          .select("id,nome,conteudo,resumo,subject_id,subjects(nome,cargo)")
          .eq("id", topicId)
          .maybeSingle();
        if (!topic) return new Response("Topic not found", { status: 404 });

        const subj = (topic as any).subjects ?? {};
        const conteudo = [topic.conteudo, (topic as any).resumo].filter(Boolean).join("\n\n");
        if (!conteudo || conteudo.length < 50) {
          return new Response("Topic has no content/summary to base questions on", { status: 400 });
        }

        const { data: existing } = await sb
          .from("questions")
          .select("enunciado")
          .eq("topic_id", topicId);
        const previas = (existing ?? []).map((q) => `- ${q.enunciado}`).join("\n");

        const n = Math.min(10, Math.max(5, count));
        const prompt = `Você é examinador de concursos do IBGE. Gere EXATAMENTE ${n} questões de múltipla escolha (4 alternativas A-D, uma correta) baseadas EXCLUSIVAMENTE no conteúdo abaixo do módulo "${topic.nome}" — matéria "${subj.nome}", cargo ${subj.cargo}.

Cubra: conceitos principais, definições, aplicação prática, e situações no estilo IBGE.

Não repita estas perguntas já existentes:
${previas || "(nenhuma)"}

CONTEÚDO:
"""
${conteudo.slice(0, 12000)}
"""

Responda APENAS com um JSON válido (sem markdown, sem texto fora do JSON), no formato:
{"questions":[{"enunciado":"...","alt_a":"...","alt_b":"...","alt_c":"...","alt_d":"...","correta":"A","explicacao":"..."}]}`;

        const gateway = createLovableAiGatewayProvider(key);
        const { text } = await generateText({
          model: gateway("google/gemini-3-flash-preview"),
          prompt,
        });

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) return new Response("AI did not return JSON", { status: 502 });
        let parsed: { questions: GenQuestion[] };
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          return new Response("Invalid JSON from AI", { status: 502 });
        }
        const qs = (parsed.questions ?? []).filter(
          (q) => q?.enunciado && q.alt_a && q.alt_b && q.alt_c && q.alt_d && /^[A-D]$/.test(q.correta),
        );
        if (qs.length === 0) return new Response("AI returned 0 valid questions", { status: 502 });

        const rows = qs.map((q) => ({
          subject_id: topic.subject_id,
          topic_id: topic.id,
          cargo: (subj.cargo ?? "AMBOS") as "ACS" | "ACI" | "AMBOS",
          enunciado: q.enunciado,
          alt_a: q.alt_a,
          alt_b: q.alt_b,
          alt_c: q.alt_c,
          alt_d: q.alt_d,
          correta: q.correta,
          explicacao: q.explicacao ?? null,
          dificuldade: "medio" as const,
        }));
        const { error: insErr, data: inserted } = await sb.from("questions").insert(rows).select("id");
        if (insErr) return new Response(insErr.message, { status: 500 });

        return Response.json({ ok: true, inserted: inserted?.length ?? 0 });
      },
    },
  },
});
