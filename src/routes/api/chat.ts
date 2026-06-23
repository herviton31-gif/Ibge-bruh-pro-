import { createFileRoute } from "@tanstack/react-router";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as { messages: UIMessage[] };
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const gateway = createLovableAiGatewayProvider(key);
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system:
            "Você é o Professor IBGE, especialista em concursos do IBGE, com foco em ACS (Agente Censitário Supervisor) e ACI (Agente Censitário de Informática). Responda em português, de forma didática, com exemplos práticos. Use markdown. Quando o aluno pedir cronograma ou plano de estudos, organize por semanas. Quando explicar questões, vá direto ao ponto e justifique a alternativa correta.",
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
