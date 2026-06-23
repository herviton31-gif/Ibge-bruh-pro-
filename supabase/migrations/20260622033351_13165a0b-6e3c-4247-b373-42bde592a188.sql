ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS duration_seconds int;

CREATE OR REPLACE FUNCTION public.submit_module_quiz(p_topic_id uuid, p_answers jsonb, p_duration_seconds int DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    IF UPPER(COALESCE(r.chosen,'')) = r.correta THEN v_correct := v_correct + 1; END IF;
    v_detail := v_detail || jsonb_build_object(
      'question_id', r.id, 'enunciado', r.enunciado, 'chosen', r.chosen,
      'correta', r.correta, 'is_correct', UPPER(COALESCE(r.chosen,'')) = r.correta,
      'explicacao', r.explicacao,
      'alt_a', r.alt_a, 'alt_b', r.alt_b, 'alt_c', r.alt_c, 'alt_d', r.alt_d, 'alt_e', r.alt_e
    );
  END LOOP;

  v_score := ROUND((v_correct::numeric / v_total) * 100, 2);
  v_passed := v_score >= 70;
  v_excellence := v_score >= 90;

  INSERT INTO public.module_attempts(user_id, topic_id, score, total_questions, correct_count, passed, excellence, answers, duration_seconds)
  VALUES (v_user, p_topic_id, v_score, v_total, v_correct, v_passed, v_excellence, v_detail, p_duration_seconds);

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
      WHERE subject_id = v_subject AND ordem > v_ordem ORDER BY ordem ASC LIMIT 1;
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
    'passed', v_passed, 'excellence', v_excellence, 'score', v_score,
    'correct', v_correct, 'total', v_total,
    'next_topic_id', v_next_topic, 'detail', v_detail,
    'attempts_count', (SELECT attempts_count FROM public.module_progress WHERE user_id=v_user AND topic_id=p_topic_id),
    'duration_seconds', p_duration_seconds
  );
END $function$;