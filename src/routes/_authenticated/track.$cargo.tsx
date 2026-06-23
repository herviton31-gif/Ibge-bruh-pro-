import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/ui-kit";
import { ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/track/$cargo")({
  component: TrackPage,
});

function TrackPage() {
  const { cargo } = useParams({ from: "/_authenticated/track/$cargo" });
  const upper = cargo.toUpperCase();

  const { data: subjects } = useQuery({
    queryKey: ["subjects", upper],
    queryFn: async () => {
      const { data } = await supabase
        .from("subjects")
        .select("*")
        .in("cargo", [upper, "AMBOS"])
        .order("ordem");
      return data ?? [];
    },
  });

  return (
    <>
      <PageHeader
        title={upper === "ACS" ? "Agente Supervisor" : "Agente de Informática"}
        subtitle={`Modo ${upper}`}
        back="/"
      />
      <div className="px-5 pt-5 space-y-3">
        {subjects?.map((s) => (
          <Link
            key={s.id}
            to="/subject/$id"
            params={{ id: s.id }}
            className="block hud-card hud-card-hover p-4 flex items-center justify-between"
          >
            <div>
              <h3 className="font-bold">{s.nome}</h3>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">
                {s.cargo}
              </p>
            </div>
            <ChevronRight className="size-5 text-neon" />
          </Link>
        ))}
        {subjects?.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-12">
            Nenhuma matéria cadastrada ainda.
          </p>
        )}
      </div>
    </>
  );
}
