import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui-kit";
import ReactMarkdown from "react-markdown";
import { Send, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/professor")({
  component: ProfessorPage,
});

function ProfessorPage() {
  const transport = useRef(new DefaultChatTransport({ api: "/api/chat" })).current;
  const { messages, sendMessage, status } = useChat({ transport });
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loading = status === "submitted" || status === "streaming";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    await sendMessage({ text: input });
    setInput("");
  }

  return (
    <div className="flex flex-col h-screen">
      <PageHeader title="Professor IBGE" subtitle="Assistente IA" back="/" />
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 pb-32">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="size-16 bg-cyber/10 rounded-2xl border border-cyber/30 grid place-items-center mx-auto mb-4 glow-cyber">
              <GraduationCap className="size-8 text-cyber" />
            </div>
            <h3 className="font-bold mb-2">Olá, recruta!</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Eu sou o Professor IBGE. Posso montar cronogramas, explicar questões, indicar videoaulas e te ajudar a passar.
            </p>
            <div className="grid gap-2 mt-6 max-w-sm mx-auto">
              {["Me explique crase com exemplos práticos", "Monte um cronograma para ACI em 60 dias", "Quais são meus pontos fracos?"].map((p) => (
                <button
                  key={p}
                  onClick={() => sendMessage({ text: p })}
                  className="text-left text-xs p-3 hud-card hud-card-hover"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => {
          const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
          return (
            <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl p-3 text-sm",
                  m.role === "user"
                    ? "bg-neon text-background"
                    : "hud-card border-l-2 border-l-cyber",
                )}
              >
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{text}</ReactMarkdown>
                </div>
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex gap-1 px-3">
            <div className="size-2 bg-cyber rounded-full animate-bounce" />
            <div className="size-2 bg-cyber rounded-full animate-bounce [animation-delay:0.15s]" />
            <div className="size-2 bg-cyber rounded-full animate-bounce [animation-delay:0.3s]" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={submit}
        className="fixed bottom-20 inset-x-0 p-3 bg-background/95 backdrop-blur-xl border-t border-border max-w-md mx-auto"
      >
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pergunte ao Professor IBGE…"
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl bg-surface border border-border focus:border-cyber focus:outline-none text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="size-12 rounded-xl bg-cyber text-background grid place-items-center disabled:opacity-50 glow-cyber"
          >
            <Send className="size-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
