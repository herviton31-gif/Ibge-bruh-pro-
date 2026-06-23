# Sistema de Progressão por Módulos + Painel Admin

## Visão geral
Transformar cada **tópico** existente em um **módulo** com fluxo obrigatório: estudar conteúdo → assistir vídeo → ler resumo → responder questionário (5–10 questões) → ser aprovado com ≥70% para desbloquear o próximo. Admin (`herviton31@gmail.com`) ganha painel completo para gerenciar tudo e ver membros ACS/ACI.

---

## 1. Banco de dados (migração)

**Nova tabela `module_attempts`** — registra cada tentativa de questionário por módulo:
- `user_id`, `topic_id`, `cargo`
- `score` (0–100), `total_questions`, `correct_count`
- `passed` (bool), `excellence` (bool, ≥90%)
- `answers` (jsonb: `[{question_id, chosen, correct}]`)
- `created_at`

**Nova tabela `module_progress`** — status por usuário/módulo:
- `user_id`, `topic_id`, `cargo`
- `status` (`locked` | `in_progress` | `completed`)
- `best_score`, `completed_at`, `attempts_count`
- unique(user_id, topic_id)

**Coluna nova em `topics`:**
- `ordem` int (já pode existir; senão adicionar) — define sequência de desbloqueio dentro da matéria
- `resumo` text — resumo curto exibido antes do quiz (separado de `conteudo` longo)

**RLS:**
- Usuário vê/insere apenas seus próprios `module_attempts` e `module_progress`
- Admin vê tudo (via `has_role`)

**Função RPC `complete_module(p_topic_id, p_score, p_answers)`** — security definer:
- Insere `module_attempts`
- Se `score >= 70`: upsert `module_progress` (status=completed, completed_at=now, best_score=greatest)
- Calcula próximo módulo da mesma matéria (próximo `ordem`) e cria `module_progress` status=`in_progress`
- Retorna `{passed, excellence, next_topic_id}`

**Função RPC `get_user_dashboard(p_user_id)`** — stats agregadas para evitar N+1.

---

## 2. Painel Admin expandido (`/admin`)

Quatro abas (atual tem 3):
1. **Questões** (existente, mantido)
2. **Vídeos** (existente, mantido)
3. **Tópicos/Resumos** — NOVO: CRUD de tópicos com editor de `conteudo` (textarea grande), `resumo`, `video_url`, `ordem`
4. **Membros** — NOVO: lista de usuários cadastrados com:
   - Nome, e-mail, cargo escolhido (ACS/ACI)
   - Módulos concluídos / total
   - Última atividade
   - Filtro por cargo
   - Botão "Ver progresso detalhado"

Server function `listMembers` (requireSupabaseAuth + checagem admin) lê `profiles` + agrega `module_progress`.

---

## 3. Fluxo do módulo (rota `/topic/$id` reformulada)

Layout em etapas com indicador visual:
```
[📖 Conteúdo] → [🎥 Vídeo] → [📝 Resumo] → [✍️ Questionário]
```

- Botão "Iniciar questionário" só habilita após scroll do conteúdo
- Quiz: 5–10 questões aleatórias do tópico, alternativas A–E
- Submit → chama RPC `complete_module`
- **Aprovado (≥70%)**: tela verde com 🏆 (se ≥90%) ou ✅, mostra próximo módulo desbloqueado, botão "Próximo módulo"
- **Reprovado (<70%)**: tela vermelha com lista de questões erradas + gabarito + explicação, botão "Revisar e tentar novamente"
- Bloqueio: se módulo anterior não concluído → tela com 🔒 e link para módulo pendente (admin ignora bloqueio)

---

## 4. Lista de matéria (`/subject/$id`) com indicadores

Cada tópico exibe um dos ícones:
- 🔒 Bloqueado (módulo anterior não concluído)
- 📖 Em andamento (iniciado, sem aprovação)
- ✅ Concluído (≥70%)
- 🏆 Excelência (≥90%)

Barra de progresso por matéria no topo: `concluídos/total`.

---

## 5. Dashboard do aluno (`/estatisticas` reformulado)

Cards:
- **Módulos concluídos** — número grande + total
- **Progresso geral** — barra circular % (concluídos / total módulos do cargo escolhido)
- **Sequência (streak)** — dias consecutivos com pelo menos 1 tentativa
- **Histórico de notas** — lista das últimas 20 tentativas (matéria, módulo, nota, data, ✅/❌)
- **Ranking** (opcional, opt-in via toggle no perfil `share_ranking bool`) — top 20 por módulos concluídos, mostra nome+avatar

---

## 6. Detalhes técnicos

- Nova lib `src/lib/modules.functions.ts` com server functions: `submitQuiz`, `getModuleStatus`, `getDashboard`, `getRanking`, `listMembers` (admin), `upsertTopic` (admin)
- Componente `<ModuleStatusIcon status="…" />` reutilizável
- Componente `<QuizRunner topicId=… />` encapsula estado da tentativa
- Cargo do usuário lido de `profiles.cargo_escolhido` (já existe na tabela `profiles`); fallback pede para escolher na home
- Não mexer em conteúdo já existente (preserva os ~582 tópicos e ~822 questões); só popular `ordem` por matéria via migração (`row_number() over (partition by subject_id order by created_at)`)
- Manter ADM button visível mas bloqueado para não-admin (conforme escolha anterior)

---

## 7. Publicação

Após implementação e validação rápida (login → abrir um módulo → fazer quiz → ver desbloqueio), publicar.

---

## O que NÃO entra agora
- Notificações push de novos módulos
- Comentários/fórum por módulo
- Exportar certificado PDF (pode ser próxima iteração)
