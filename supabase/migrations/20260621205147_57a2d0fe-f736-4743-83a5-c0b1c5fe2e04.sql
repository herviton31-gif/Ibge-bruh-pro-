
-- Complete a module that has no quiz
CREATE OR REPLACE FUNCTION public.complete_module_no_quiz(p_topic_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user uuid := auth.uid();
  v_subject uuid; v_ordem int; v_next uuid; v_qcount int;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT subject_id, ordem INTO v_subject, v_ordem FROM public.topics WHERE id = p_topic_id;
  IF v_subject IS NULL THEN RAISE EXCEPTION 'topic not found'; END IF;
  SELECT count(*) INTO v_qcount FROM public.questions WHERE topic_id = p_topic_id;
  IF v_qcount > 0 THEN RAISE EXCEPTION 'this module has a quiz - use submit_module_quiz'; END IF;
  IF NOT public.module_is_unlocked(v_user, p_topic_id) THEN RAISE EXCEPTION 'module locked'; END IF;

  INSERT INTO public.module_progress(user_id, topic_id, status, best_score, completed_at)
  VALUES (v_user, p_topic_id, 'completed', 100, now())
  ON CONFLICT (user_id, topic_id) DO UPDATE SET
    status='completed', completed_at = COALESCE(public.module_progress.completed_at, now()),
    best_score = GREATEST(public.module_progress.best_score, 100), updated_at = now();

  SELECT id INTO v_next FROM public.topics
    WHERE subject_id = v_subject AND ordem > v_ordem ORDER BY ordem ASC LIMIT 1;
  IF v_next IS NOT NULL THEN
    INSERT INTO public.module_progress(user_id, topic_id, status)
    VALUES (v_user, v_next, 'in_progress') ON CONFLICT (user_id, topic_id) DO NOTHING;
  END IF;
  RETURN jsonb_build_object('ok', true, 'next_topic_id', v_next);
END $$;

-- Admin: list all members with email and progress %
CREATE OR REPLACE FUNCTION public.admin_list_members()
RETURNS TABLE(
  id uuid, nome text, email text, cargo_alvo text, created_at timestamptz,
  ultimo_estudo date, nivel int, streak int,
  completed int, total_modules int, progress_pct numeric, active boolean
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN QUERY
  WITH totals AS (
    SELECT p.id AS uid, p.cargo_alvo,
      (SELECT count(*)::int FROM public.topics t JOIN public.subjects s ON s.id=t.subject_id
        WHERE p.cargo_alvo IS NULL OR s.cargo = p.cargo_alvo::text OR s.cargo='AMBOS') AS total,
      (SELECT count(*)::int FROM public.module_progress mp WHERE mp.user_id=p.id AND mp.status='completed') AS done
    FROM public.profiles p
  )
  SELECT p.id, p.nome, u.email::text, p.cargo_alvo::text, p.created_at, p.ultimo_estudo,
    p.nivel, p.streak,
    t.done, t.total,
    CASE WHEN t.total>0 THEN ROUND((t.done::numeric / t.total)*100, 1) ELSE 0 END,
    (p.ultimo_estudo IS NOT NULL AND p.ultimo_estudo >= (current_date - 7))
  FROM public.profiles p
  LEFT JOIN auth.users u ON u.id = p.id
  LEFT JOIN totals t ON t.uid = p.id
  ORDER BY p.created_at DESC;
END $$;

-- Admin: global stats
CREATE OR REPLACE FUNCTION public.admin_global_stats()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT jsonb_build_object(
    'total_users', (SELECT count(*) FROM public.profiles),
    'total_completed', (SELECT count(*) FROM public.module_progress WHERE status='completed'),
    'avg_score', COALESCE((SELECT ROUND(AVG(score)::numeric,1) FROM public.module_attempts), 0),
    'total_attempts', (SELECT count(*) FROM public.module_attempts),
    'ranking', COALESCE((
      SELECT jsonb_agg(r) FROM (
        SELECT p.id, p.nome, p.avatar_url,
          COUNT(*) FILTER (WHERE mp.status='completed')::int AS completed,
          COUNT(*) FILTER (WHERE mp.excellence)::int AS excellence,
          COALESCE(ROUND(AVG(ma.score)::numeric,1),0) AS avg_score
        FROM public.profiles p
        LEFT JOIN public.module_progress mp ON mp.user_id=p.id
        LEFT JOIN public.module_attempts ma ON ma.user_id=p.id
        GROUP BY p.id, p.nome, p.avatar_url
        HAVING COUNT(*) FILTER (WHERE mp.status='completed') > 0
        ORDER BY completed DESC, excellence DESC, avg_score DESC
        LIMIT 10
      ) r
    ), '[]'::jsonb)
  ) INTO v;
  RETURN v;
END $$;

GRANT EXECUTE ON FUNCTION public.complete_module_no_quiz(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_members() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_global_stats() TO authenticated;
