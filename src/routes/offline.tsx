import { createFileRoute, Link } from "@tanstack/react-router";
import { WifiOff } from "lucide-react";

function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center">
      <div className="rounded-full border-2 border-primary/40 bg-primary/10 p-6 mb-6">
        <WifiOff className="h-12 w-12 text-primary" />
      </div>
      <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
        Você está offline
      </h1>
      <p className="mt-3 max-w-sm text-sm text-muted-foreground">
        Essa página ainda não foi salva no seu dispositivo. Conecte-se à internet para acessá-la.
        Conteúdos já carregados continuam disponíveis.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 justify-center">
        <button
          onClick={() => window.location.reload()}
          className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition"
        >
          Tentar novamente
        </button>
        <Link
          to="/"
          className="rounded-md border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition"
        >
          Ir para o início
        </Link>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/offline")({
  component: OfflinePage,
  head: () => ({
    meta: [
      { title: "Offline — IBGE MASTER" },
      { name: "description", content: "Você está sem conexão." },
    ],
  }),
});
