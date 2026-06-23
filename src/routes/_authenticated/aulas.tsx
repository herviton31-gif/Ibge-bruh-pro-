import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/aulas")({
  component: AulasPage,
});

function AulasPage() {
  const [filter, setFilter] = useState<"TODOS" | "ACS" | "ACI">("TODOS");
  const { data: videos } = useQuery({
    queryKey: ["videos", filter],
    queryFn: async () => {
      let q = supabase.from("videos").select("*").order("created_at", { ascending: false });
      if (filter !== "TODOS") q = q.in("cargo", [filter, "AMBOS"]);
      const { data } = await q;
      return data ?? [];
    },
  });

  return (
    <>
      <PageHeader title="Videoaulas" subtitle="YouTube integrado" back="/" />
      <div className="px-5 pt-5">
        <div className="flex gap-2 mb-4">
          {(["TODOS", "ACS", "ACI"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide border",
                filter === f
                  ? "bg-neon text-background border-neon"
                  : "bg-surface text-muted-foreground border-border",
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {videos?.map((v) => (
            <div key={v.id} className="hud-card overflow-hidden">
              <div className="aspect-video bg-surface-2">
                <iframe
                  src={`https://www.youtube.com/embed/${v.youtube_id}`}
                  className="w-full h-full"
                  allowFullScreen
                  title={v.titulo}
                />
              </div>
              <div className="p-3">
                <h3 className="font-bold text-sm">{v.titulo}</h3>
                <p className="text-[11px] text-muted-foreground">
                  {v.professor} · {v.duracao_min}min · {v.cargo}
                </p>
              </div>
            </div>
          ))}
          {videos?.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-12">Nenhuma aula ainda.</p>
          )}
        </div>
      </div>
    </>
  );
}
