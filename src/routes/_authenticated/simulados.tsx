import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, NeonButton } from "@/components/ui-kit";
import { Trophy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/simulados")({
  component: SimuladosPage,
});

function SimuladosPage() {
  const opts = [
    { cargo: "ACS", qtd: 20 },
    { cargo: "ACS", qtd: 50 },
    { cargo: "ACS", qtd: 100 },
    { cargo: "ACI", qtd: 20 },
    { cargo: "ACI", qtd: 50 },
    { cargo: "ACI", qtd: 100 },
  ];
  return (
    <>
      <PageHeader title="Simulados" subtitle="Arena de combate" back="/" />
      <div className="px-5 pt-5 grid grid-cols-2 gap-3">
        {opts.map((o, i) => (
          <Link key={i} to="/simulado/$cargo/$qtd" params={{ cargo: o.cargo, qtd: String(o.qtd) }}>
            <div className="hud-card hud-card-hover p-4 text-center">
              <Trophy className={o.cargo === "ACS" ? "size-6 mx-auto text-neon mb-2" : "size-6 mx-auto text-cyber mb-2"} />
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{o.cargo}</p>
              <p className="text-2xl font-display font-bold">{o.qtd}</p>
              <p className="text-[10px] text-muted-foreground">questões</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
