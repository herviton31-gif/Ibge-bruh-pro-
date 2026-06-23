import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { checkIsAdmin, claimFirstAdmin } from "@/lib/admin.functions";
import { AppShell } from "@/components/app-shell";
import { NeonButton, PageHeader } from "@/components/ui-kit";
import { toast } from "sonner";
import { Plus, Trash2, Shield, Pencil, Save, X, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin — IBGE MASTER" }] }),
  component: AdminPage,
});

type Tab = "questoes" | "videos" | "topicos" | "membros" | "materias";

function AdminPage() {
  const navigate = useNavigate();
  const claim = useServerFn(claimFirstAdmin);
  const check = useServerFn(checkIsAdmin);
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("topicos");

  const adminQ = useQuery({ queryKey: ["isAdmin"], queryFn: () => check() });

  if (adminQ.isLoading) {
    return (
      <AppShell>
        <div className="px-5 py-10 text-center text-muted-foreground">Carregando…</div>
      </AppShell>
    );
  }

  if (!adminQ.data?.isAdmin) {
    return (
      <AppShell>
        <PageHeader title="Acesso Admin" subtitle="Restrito" />
        <div className="px-5 space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-cyber">
              <Shield className="size-5" />
              <span className="font-display uppercase tracking-widest text-xs">Sem permissão</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Apenas o administrador pode editar conteúdo. Os demais usuários podem visualizar, responder
              questionários e marcar dias estudados.
            </p>
            <NeonButton
              onClick={async () => {
                try {
                  const r = await claim();
                  toast[r.ok ? "success" : "error"](r.message);
                  qc.invalidateQueries({ queryKey: ["isAdmin"] });
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Erro");
                }
              }}
            >
              ⚡ Reivindicar Admin
            </NeonButton>
            <button
              className="text-xs text-muted-foreground hover:text-neon w-full"
              onClick={() => navigate({ to: "/" })}
            >
              ← Voltar
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  const tabs: Array<{ k: Tab; label: string }> = [
    { k: "topicos", label: "Módulos" },
    { k: "questoes", label: "Questões" },
    { k: "videos", label: "Vídeos" },
    { k: "membros", label: "Membros" },
    { k: "materias", label: "Matérias" },
  ];

  return (
    <AppShell>
      <PageHeader title="Admin" subtitle="Gerenciar conteúdo" />
      <div className="px-5">
        <AdminStats />
        <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-surface border border-border mb-4">

          {tabs.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={`px-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors ${
                tab === t.k ? "bg-neon text-background" : "text-muted-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "topicos" && <TopicosAdmin />}
        {tab === "questoes" && <QuestoesAdmin />}
        {tab === "videos" && <VideosAdmin />}
        {tab === "membros" && <MembrosAdmin />}
        {tab === "materias" && <MateriasAdmin />}
      </div>
    </AppShell>
  );
}

function useSubjects() {
  return useQuery({
    queryKey: ["subjects-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subjects")
        .select("id, nome, slug, cargo")
        .order("cargo")
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });
}

/* ========== MÓDULOS (TÓPICOS) ========== */
function TopicosAdmin() {
  const qc = useQueryClient();
  const subjects = useSubjects();
  const [subjectId, setSubjectId] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ nome: "", resumo: "", conteudo: "", video_url: "", ordem: 1 });

  const list = useQuery({
    queryKey: ["admin-topics", subjectId],
    enabled: !!subjectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("topics")
        .select("id, nome, resumo, conteudo, video_url, ordem")
        .eq("subject_id", subjectId)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  function startEdit(t: any) {
    setEditing(t.id);
    setCreating(false);
    setForm({
      nome: t.nome ?? "",
      resumo: t.resumo ?? "",
      conteudo: t.conteudo ?? "",
      video_url: t.video_url ?? "",
      ordem: t.ordem ?? 1,
    });
  }

  function startNew() {
    const nextOrdem = (list.data?.length ?? 0) + 1;
    setEditing(null);
    setCreating(true);
    setForm({ nome: "", resumo: "", conteudo: "", video_url: "", ordem: nextOrdem });
  }

  async function save() {
    if (!form.nome) return toast.error("Nome obrigatório");
    if (creating) {
      if (!subjectId) return toast.error("Selecione a matéria");
      const { error } = await supabase.from("topics").insert({ ...form, subject_id: subjectId });
      if (error) return toast.error(error.message);
      toast.success("Módulo criado");
    } else if (editing) {
      const { error } = await supabase.from("topics").update(form).eq("id", editing);
      if (error) return toast.error(error.message);
      toast.success("Módulo atualizado");
    }
    setEditing(null); setCreating(false);
    qc.invalidateQueries({ queryKey: ["admin-topics", subjectId] });
  }

  async function remove(id: string) {
    if (!confirm("Excluir módulo? Isto remove questões e progresso vinculados.")) return;
    const { error } = await supabase.from("topics").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Excluído");
    qc.invalidateQueries({ queryKey: ["admin-topics", subjectId] });
  }

  const showForm = creating || editing;

  return (
    <div className="space-y-3">
      <select
        className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
        value={subjectId}
        onChange={(e) => { setSubjectId(e.target.value); setEditing(null); setCreating(false); }}
      >
        <option value="">Selecione a matéria…</option>
        {subjects.data?.map((s) => (
          <option key={s.id} value={s.id}>[{s.cargo}] {s.nome}</option>
        ))}
      </select>

      {subjectId && (
        <NeonButton onClick={startNew}>
          <Plus className="inline size-4 mr-1" /> Novo Módulo
        </NeonButton>
      )}

      {showForm && (
        <div className="rounded-2xl border border-neon/30 bg-surface p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-[11px] font-bold uppercase tracking-widest text-neon">
              {creating ? "Novo módulo" : "Editar módulo"}
            </h4>
            <button onClick={() => { setEditing(null); setCreating(false); }} className="text-muted-foreground">
              <X className="size-4" />
            </button>
          </div>
          <input
            placeholder="Nome do módulo"
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
          />
          <input
            type="number"
            placeholder="Ordem"
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.ordem}
            onChange={(e) => setForm({ ...form, ordem: Number(e.target.value) })}
          />
          <input
            placeholder="Link do vídeo (YouTube)"
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.video_url}
            onChange={(e) => setForm({ ...form, video_url: e.target.value })}
          />
          <textarea
            placeholder="Conteúdo de estudo (markdown)"
            rows={6}
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm font-mono"
            value={form.conteudo}
            onChange={(e) => setForm({ ...form, conteudo: e.target.value })}
          />
          <textarea
            placeholder="Resumo (markdown)"
            rows={8}
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm font-mono"
            value={form.resumo}
            onChange={(e) => setForm({ ...form, resumo: e.target.value })}
          />
          <NeonButton onClick={save}>
            <Save className="inline size-4 mr-1" /> Salvar
          </NeonButton>
        </div>
      )}

      <div className="space-y-2">
        {list.data?.map((t) => (
          <div key={t.id} className="rounded-xl border border-border bg-surface p-3 flex gap-2 items-start">
            <div className="text-[10px] font-bold text-neon shrink-0 w-7 text-center">
              #{t.ordem}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{t.nome}</div>
              <div className="text-[10px] text-muted-foreground">
                {t.video_url ? "🎥 " : ""}{t.resumo ? "📝 " : ""}{t.conteudo ? "📖" : ""}
              </div>
            </div>
            <button onClick={() => startEdit(t)} className="text-cyber hover:text-neon">
              <Pencil className="size-4" />
            </button>
            <button onClick={() => remove(t.id)} className="text-destructive hover:text-red-400">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {subjectId && list.data?.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-6">Nenhum módulo nesta matéria.</p>
        )}
      </div>
    </div>
  );
}

/* ========== STATS GLOBAIS ========== */
function AdminStats() {
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_global_stats");
      if (error) throw error;
      return data as {
        total_users: number; total_completed: number; avg_score: number; total_attempts: number;
        ranking: Array<{ id: string; nome: string; completed: number; excellence: number; avg_score: number }>;
      };
    },
  });
  if (!stats.data) return null;
  const s = stats.data;
  return (
    <div className="space-y-3 mb-4">
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-border bg-surface p-3 text-center">
          <div className="text-xl font-display font-bold text-neon">{s.total_users}</div>
          <div className="text-[9px] uppercase tracking-widest text-muted-foreground">Usuários</div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-3 text-center">
          <div className="text-xl font-display font-bold text-cyber">{s.total_completed}</div>
          <div className="text-[9px] uppercase tracking-widest text-muted-foreground">Módulos OK</div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-3 text-center">
          <div className="text-xl font-display font-bold text-warn">{Number(s.avg_score).toFixed(0)}%</div>
          <div className="text-[9px] uppercase tracking-widest text-muted-foreground">Média</div>
        </div>
      </div>
      {s.ranking?.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-neon mb-2">🏆 Top Alunos</div>
          <div className="space-y-1">
            {s.ranking.slice(0, 5).map((r, i) => (
              <div key={r.id} className="flex items-center gap-2 text-xs">
                <span className="w-5 text-center font-bold text-cyber">{i + 1}º</span>
                <span className="flex-1 truncate">{r.nome ?? "—"}</span>
                <span className="text-neon font-bold">{r.completed}</span>
                <span className="text-warn text-[10px]">{Number(r.avg_score).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ========== MEMBROS ========== */
function MembrosAdmin() {
  const [cargo, setCargo] = useState<string>("TODOS");
  const list = useQuery({
    queryKey: ["admin-members-full"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_members");
      if (error) throw error;
      return (data ?? []) as Array<{
        id: string; nome: string | null; email: string | null;
        cargo_alvo: string | null; created_at: string; ultimo_estudo: string | null;
        nivel: number; streak: number; completed: number; total_modules: number;
        progress_pct: number; active: boolean;
      }>;
    },
  });
  const filtered = (list.data ?? []).filter((m) => cargo === "TODOS" || m.cargo_alvo === cargo);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Users className="size-4 text-neon" />
        <span className="text-[11px] uppercase tracking-widest text-muted-foreground">Filtrar por cargo</span>
      </div>
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface border border-border">
        {["TODOS", "ACS", "ACI"].map((c) => (
          <button
            key={c}
            onClick={() => setCargo(c)}
            className={`px-2 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
              cargo === c ? "bg-cyber text-background" : "text-muted-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="text-xs text-muted-foreground">{filtered.length} membro(s)</div>
      <div className="space-y-2">
        {filtered.map((m) => (
          <div key={m.id} className="rounded-xl border border-border bg-surface p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{m.nome ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground truncate">{m.email ?? "—"}</div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-[9px] font-bold uppercase tracking-widest text-cyber">
                  {m.cargo_alvo ?? "?"}
                </span>
                <span className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                  m.active ? "bg-neon/20 text-neon" : "bg-muted text-muted-foreground"
                }`}>
                  {m.active ? "Ativo" : "Inativo"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-surface-2 overflow-hidden">
                <div className="h-full bg-neon" style={{ width: `${Math.min(100, Number(m.progress_pct))}%` }} />
              </div>
              <span className="text-[10px] font-bold text-neon w-10 text-right">
                {Number(m.progress_pct).toFixed(0)}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
              <div>📚 {m.completed}/{m.total_modules}</div>
              <div>🔥 {m.streak}d</div>
              <div className="truncate">📅 {new Date(m.created_at).toLocaleDateString("pt-BR")}</div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-xs text-muted-foreground py-6">Nenhum membro encontrado.</p>
        )}
      </div>
    </div>
  );
}


/* ========== QUESTÕES ========== */
function QuestoesAdmin() {
  const qc = useQueryClient();
  const subjects = useSubjects();
  const list = useQuery({
    queryKey: ["admin-questions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("questions")
        .select("id, enunciado, cargo, correta, subjects(nome)")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    subject_id: "",
    cargo: "AMBOS" as "ACS" | "ACI" | "AMBOS",
    enunciado: "",
    alt_a: "", alt_b: "", alt_c: "", alt_d: "", alt_e: "",
    correta: "A" as "A" | "B" | "C" | "D" | "E",
    explicacao: "",
    dificuldade: "medio" as "facil" | "medio" | "dificil",
  });

  async function save() {
    if (!form.subject_id || !form.enunciado || !form.alt_a) {
      toast.error("Preencha matéria, enunciado e alternativas A–D");
      return;
    }
    const { error } = await supabase.from("questions").insert({ ...form, alt_e: form.alt_e || null });
    if (error) return toast.error(error.message);
    toast.success("Questão criada!");
    setOpen(false);
    setForm({ ...form, enunciado: "", alt_a: "", alt_b: "", alt_c: "", alt_d: "", alt_e: "", explicacao: "" });
    qc.invalidateQueries({ queryKey: ["admin-questions"] });
  }

  async function remove(id: string) {
    if (!confirm("Excluir questão?")) return;
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-questions"] });
  }

  return (
    <div className="space-y-3">
      <NeonButton onClick={() => setOpen((v) => !v)}>
        <Plus className="inline size-4 mr-1" /> {open ? "Cancelar" : "Nova questão"}
      </NeonButton>
      {open && (
        <div className="rounded-2xl border border-neon/30 bg-surface p-4 space-y-2">
          <select
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.subject_id}
            onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
          >
            <option value="">Selecione a matéria</option>
            {subjects.data?.map((s) => (
              <option key={s.id} value={s.id}>[{s.cargo}] {s.nome}</option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-2">
            <select
              className="px-3 py-2 rounded-lg bg-surface-2 border border-border text-xs"
              value={form.cargo}
              onChange={(e) => setForm({ ...form, cargo: e.target.value as any })}
            >
              <option>ACS</option><option>ACI</option><option>AMBOS</option>
            </select>
            <select
              className="px-3 py-2 rounded-lg bg-surface-2 border border-border text-xs"
              value={form.correta}
              onChange={(e) => setForm({ ...form, correta: e.target.value as any })}
            >
              {["A", "B", "C", "D", "E"].map((x) => <option key={x}>{x}</option>)}
            </select>
            <select
              className="px-3 py-2 rounded-lg bg-surface-2 border border-border text-xs"
              value={form.dificuldade}
              onChange={(e) => setForm({ ...form, dificuldade: e.target.value as any })}
            >
              <option value="facil">Fácil</option>
              <option value="medio">Médio</option>
              <option value="dificil">Difícil</option>
            </select>
          </div>
          <textarea
            placeholder="Enunciado"
            rows={3}
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.enunciado}
            onChange={(e) => setForm({ ...form, enunciado: e.target.value })}
          />
          {(["alt_a", "alt_b", "alt_c", "alt_d", "alt_e"] as const).map((k) => (
            <input
              key={k}
              placeholder={`Alternativa ${k.slice(-1).toUpperCase()}${k === "alt_e" ? " (opcional)" : ""}`}
              className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          ))}
          <textarea
            placeholder="Explicação"
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.explicacao}
            onChange={(e) => setForm({ ...form, explicacao: e.target.value })}
          />
          <NeonButton onClick={save}>Salvar Questão</NeonButton>
        </div>
      )}
      <div className="space-y-2">
        {list.data?.map((q: any) => (
          <div key={q.id} className="rounded-xl border border-border bg-surface p-3 flex gap-2">
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-cyber">
                {q.cargo} • Gabarito {q.correta}
              </div>
              <div className="text-sm line-clamp-2">{q.enunciado}</div>
            </div>
            <button onClick={() => remove(q.id)} className="text-destructive hover:text-red-400 self-start">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========== VÍDEOS ========== */
function VideosAdmin() {
  const qc = useQueryClient();
  const subjects = useSubjects();
  const list = useQuery({
    queryKey: ["admin-videos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id, titulo, professor, cargo, youtube_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [form, setForm] = useState({
    titulo: "", youtube_id: "", professor: "", duracao_min: 30,
    cargo: "AMBOS" as "ACS" | "ACI" | "AMBOS", subject_id: "",
  });

  async function save() {
    if (!form.titulo || !form.youtube_id) return toast.error("Título e YouTube ID obrigatórios");
    const { error } = await supabase.from("videos").insert({ ...form, subject_id: form.subject_id || null });
    if (error) return toast.error(error.message);
    toast.success("Vídeo adicionado");
    setForm({ ...form, titulo: "", youtube_id: "", professor: "" });
    qc.invalidateQueries({ queryKey: ["admin-videos"] });
  }

  async function remove(id: string) {
    if (!confirm("Excluir vídeo?")) return;
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-videos"] });
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-2">
        <input placeholder="Título" className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
          value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
        <input placeholder="YouTube ID" className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
          value={form.youtube_id} onChange={(e) => setForm({ ...form, youtube_id: e.target.value })} />
        <input placeholder="Professor" className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
          value={form.professor} onChange={(e) => setForm({ ...form, professor: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <input type="number" placeholder="Duração (min)" className="px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.duracao_min} onChange={(e) => setForm({ ...form, duracao_min: Number(e.target.value) })} />
          <select className="px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
            value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value as any })}>
            <option>ACS</option><option>ACI</option><option>AMBOS</option>
          </select>
        </div>
        <select className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-sm"
          value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })}>
          <option value="">(sem matéria)</option>
          {subjects.data?.map((s) => (<option key={s.id} value={s.id}>[{s.cargo}] {s.nome}</option>))}
        </select>
        <NeonButton onClick={save}><Plus className="inline size-4 mr-1" /> Adicionar Vídeo</NeonButton>
      </div>
      <div className="space-y-2">
        {list.data?.map((v) => (
          <div key={v.id} className="rounded-xl border border-border bg-surface p-3 flex gap-2">
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{v.titulo}</div>
              <div className="text-[10px] text-muted-foreground">{v.cargo} • {v.professor} • {v.youtube_id}</div>
            </div>
            <button onClick={() => remove(v.id)} className="text-destructive hover:text-red-400">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========== MATÉRIAS ========== */
function MateriasAdmin() {
  const subjects = useSubjects();
  return (
    <div className="space-y-2">
      {subjects.data?.map((s) => (
        <div key={s.id} className="rounded-xl border border-border bg-surface p-3 flex justify-between">
          <div>
            <div className="text-sm font-medium">{s.nome}</div>
            <div className="text-[10px] text-muted-foreground">{s.slug}</div>
          </div>
          <span className="text-[10px] font-bold text-neon">{s.cargo}</span>
        </div>
      ))}
      <p className="text-xs text-muted-foreground text-center pt-2">Edição de matérias via migração.</p>
    </div>
  );
}
