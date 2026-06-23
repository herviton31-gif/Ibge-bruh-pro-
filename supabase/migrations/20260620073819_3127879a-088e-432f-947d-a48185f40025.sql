
-- Tabelas de progressão de módulos
CREATE TABLE public.module_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  score numeric(5,2) NOT NULL,
  total_questions int NOT NULL,
  correct_count int NOT NULL,
  passed boolean NOT NULL,
  excellence boolean NOT NULL DEFAULT false,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.module_attempts TO authenticated;
GRANT ALL ON public.module_attempts TO service_role;
ALTER TABLE public.module_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own attempts select" ON public.module_attempts FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own attempts insert" ON public.module_attempts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.module_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed')),
  best_score numeric(5,2) NOT NULL DEFAULT 0,
  attempts_count int NOT NULL DEFAULT 0,
  completed_at timestamptz,
  excellence boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, topic_id)
);
GRANT SELECT, INSERT, UPDATE ON public.module_progress TO authenticated;
GRANT ALL ON public.module_progress TO service_role;
ALTER TABLE public.module_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own progress select" ON public.module_progress FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own progress upsert" ON public.module_progress FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own progress update" ON public.module_progress FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Toggle de ranking opt-in no profile
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS share_ranking boolean NOT NULL DEFAULT true;

-- Coluna conteudo no topics (texto longo opcional separado do resumo)
ALTER TABLE public.topics ADD COLUMN IF NOT EXISTS conteudo text;

-- RPC: submeter quiz, calcular score, registrar tentativa, atualizar progresso, desbloquear próximo
CREATE OR REPLACE FUNCTION public.submit_module_quiz(
  p_topic_id uuid,
  p_answers jsonb -- [{question_id, chosen}]
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_total int;
  v_correct int := 0;
  v_score numeric(5,2);
  v_passed boolean;
  v_excellence boolean;
  v_subject uuid;
  v_ordem int;
  v_next_topic uuid;
  v_detail jsonb := '[]'::jsonb;
  r record;
  v_chosen text;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;

  SELECT subject_id, ordem INTO v_subject, v_ordem FROM public.topics WHERE id = p_topic_id;
  IF v_subject IS NULL THEN RAISE EXCEPTION 'topic not found'; END IF;

  v_total := jsonb_array_length(p_answers);
  IF v_total = 0 THEN RAISE EXCEPTION 'no answers'; END IF;

  FOR r IN
    SELECT q.id, q.correta, q.enunciado, q.explicacao,
           q.alt_a, q.alt_b, q.alt_c, q.alt_d, q.alt_e,
           a->>'chosen' AS chosen
    FROM jsonb_array_elements(p_answers) a
    JOIN public.questions q ON q.id = (a->>'question_id')::uuid
  LOOP
    IF UPPER(COALESCE(r.chosen,'')) = r.correta THEN
      v_correct := v_correct + 1;
    END IF;
    v_detail := v_detail || jsonb_build_object(
      'question_id', r.id,
      'enunciado', r.enunciado,
      'chosen', r.chosen,
      'correta', r.correta,
      'is_correct', UPPER(COALESCE(r.chosen,'')) = r.correta,
      'explicacao', r.explicacao
    );
  END LOOP;

  v_score := ROUND((v_correct::numeric / v_total) * 100, 2);
  v_passed := v_score >= 70;
  v_excellence := v_score >= 90;

  INSERT INTO public.module_attempts(user_id, topic_id, score, total_questions, correct_count, passed, excellence, answers)
  VALUES (v_user, p_topic_id, v_score, v_total, v_correct, v_passed, v_excellence, v_detail);

  IF v_passed THEN
    INSERT INTO public.module_progress(user_id, topic_id, status, best_score, attempts_count, completed_at, excellence)
    VALUES (v_user, p_topic_id, 'completed', v_score, 1, now(), v_excellence)
    ON CONFLICT (user_id, topic_id) DO UPDATE SET
      status = 'completed',
      best_score = GREATEST(public.module_progress.best_score, EXCLUDED.best_score),
      attempts_count = public.module_progress.attempts_count + 1,
      completed_at = COALESCE(public.module_progress.completed_at, now()),
      excellence = public.module_progress.excellence OR EXCLUDED.excellence,
      updated_at = now();

    SELECT id INTO v_next_topic FROM public.topics
      WHERE subject_id = v_subject AND ordem > v_ordem
      ORDER BY ordem ASC LIMIT 1;

    IF v_next_topic IS NOT NULL THEN
      INSERT INTO public.module_progress(user_id, topic_id, status)
      VALUES (v_user, v_next_topic, 'in_progress')
      ON CONFLICT (user_id, topic_id) DO NOTHING;
    END IF;
  ELSE
    INSERT INTO public.module_progress(user_id, topic_id, status, attempts_count)
    VALUES (v_user, p_topic_id, 'in_progress', 1)
    ON CONFLICT (user_id, topic_id) DO UPDATE SET
      attempts_count = public.module_progress.attempts_count + 1,
      updated_at = now();
  END IF;

  RETURN jsonb_build_object(
    'passed', v_passed,
    'excellence', v_excellence,
    'score', v_score,
    'correct', v_correct,
    'total', v_total,
    'next_topic_id', v_next_topic,
    'detail', v_detail
  );
END $$;

GRANT EXECUTE ON FUNCTION public.submit_module_quiz(uuid, jsonb) TO authenticated;

-- Renumerar ordem dos topics por subject_id para garantir sequência contínua
WITH ranked AS (
  SELECT id, row_number() OVER (PARTITION BY subject_id ORDER BY ordem, created_at) AS rn
  FROM public.topics
)
UPDATE public.topics t SET ordem = r.rn FROM ranked r WHERE t.id = r.id;

-- Função: status do módulo (verifica se está desbloqueado)
CREATE OR REPLACE FUNCTION public.module_is_unlocked(p_user uuid, p_topic_id uuid)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_subject uuid; v_ordem int; v_prev uuid;
BEGIN
  SELECT subject_id, ordem INTO v_subject, v_ordem FROM public.topics WHERE id = p_topic_id;
  IF v_subject IS NULL THEN RETURN false; END IF;
  IF v_ordem <= 1 THEN RETURN true; END IF;
  IF public.has_role(p_user,'admin') THEN RETURN true; END IF;
  SELECT id INTO v_prev FROM public.topics
    WHERE subject_id = v_subject AND ordem < v_ordem
    ORDER BY ordem DESC LIMIT 1;
  IF v_prev IS NULL THEN RETURN true; END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.module_progress
    WHERE user_id = p_user AND topic_id = v_prev AND status = 'completed'
  );
END $$;
GRANT EXECUTE ON FUNCTION public.module_is_unlocked(uuid, uuid) TO authenticated;

-- Ranking público (opt-in)
CREATE OR REPLACE FUNCTION public.get_ranking(p_limit int DEFAULT 20)
RETURNS TABLE(user_id uuid, nome text, avatar_url text, completed int, excellence int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT p.id, p.nome, p.avatar_url,
    COUNT(*) FILTER (WHERE mp.status='completed')::int AS completed,
    COUNT(*) FILTER (WHERE mp.excellence)::int AS excellence
  FROM public.profiles p
  LEFT JOIN public.module_progress mp ON mp.user_id = p.id
  WHERE p.share_ranking = true
  GROUP BY p.id, p.nome, p.avatar_url
  HAVING COUNT(*) FILTER (WHERE mp.status='completed') > 0
  ORDER BY completed DESC, excellence DESC
  LIMIT p_limit
$$;
GRANT EXECUTE ON FUNCTION public.get_ranking(int) TO authenticated, anon;
