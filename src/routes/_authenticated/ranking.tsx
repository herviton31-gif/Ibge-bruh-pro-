import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/ui-kit";
import { Switch } from "@/components/ui/switch";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/ranking")({
  ssr: false,
  component: RankingPage,
});

function RankingPage() {
  const { data } = useQuery({
    queryKey: ["ranking"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id;
      const [rankRes, profileRes] = await Promise.all([
        supabase.rpc("get_ranking", { p_limit: 50 }),
        uid ? supabase.from("profiles").select("share_ranking").eq("id", uid).maybeSingle() : Promise.resolve({ data: null }),
      ]);
      return { ranking: (rankRes.data ?? []) as Array<{ user_id: string; nome: string; avatar_url: string | null; completed: number; excellence: number }>, share: profileRes.data?.share_ranking ?? true, uid };
    },
  });

  const [share, setShare] = useState(true);
  useEffect(() => {
    if (data) setShare(data.share);
  }, [data]);

  async function toggle(v: boolean) {
    setShare(v);
    if (!data?.uid) return;
    const { error } = await supabase.from("profiles").update({ share_ranking: v }).eq("id", data.uid);
    if (error) toast.error("Erro ao atualizar");
    else toast.success(v ? "Você aparece no ranking" : "Você foi removido do ranking");
  }

  return (
    <>
      <PageHeader title="🏅 Ranking" subtitle="Top estudantes" back="/estatisticas" />
      <div className="px-5 pt-5 space-y-4">
        <div className="hud-card p-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Aparecer no ranking</div>
            <div className="text-[11px] text-muted-foreground">Compartilhar nome e progresso</div>
          </div>
          <Switch checked={share} onCheckedChange={toggle} />
        </div>

        <div className="space-y-2">
          {data?.ranking.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-12">
              Ranking vazio. Seja o primeiro!
            </p>
          )}
          {data?.ranking.map((r, i) => (
            <div key={r.user_id} className="hud-card p-3 flex items-center gap-3">
              <div className="size-9 rounded-lg grid place-items-center font-display font-bold text-sm bg-neon-soft text-neon border border-neon/30">
                {i + 1}
              </div>
              {r.avatar_url ? (
                <img src={r.avatar_url} alt="" className="size-9 rounded-full" />
              ) : (
                <div className="size-9 rounded-full bg-surface-2 border border-border" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{r.nome ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">
                  {r.completed} módulos · 🏆 {r.excellence} excelência
                </div>
              </div>
              {i === 0 && <div className="text-xl">🥇</div>}
              {i === 1 && <div className="text-xl">🥈</div>}
              {i === 2 && <div className="text-xl">🥉</div>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
