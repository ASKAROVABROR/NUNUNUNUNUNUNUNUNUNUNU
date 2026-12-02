ALTER TABLE public.premium_requests ADD COLUMN receipt_path text;
CREATE TABLE public.payment_settings (id boolean PRIMARY KEY DEFAULT true CHECK(id), destination text NOT NULL DEFAULT '', recipient text NOT NULL DEFAULT '');
GRANT SELECT ON public.payment_settings TO authenticated;
GRANT ALL ON public.payment_settings TO service_role;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY payment_settings_read ON public.payment_settings FOR SELECT TO authenticated USING(true);
INSERT INTO public.payment_settings(id) VALUES(true);
CREATE POLICY receipt_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='payment-receipts' AND (storage.foldername(name))[1]=(select auth.uid())::text);
CREATE POLICY receipt_read ON storage.objects FOR SELECT TO authenticated USING(bucket_id='payment-receipts' AND (storage.foldername(name))[1]=(select auth.uid())::text);
CREATE POLICY receipt_remove ON storage.objects FOR DELETE TO authenticated USING(bucket_id='payment-receipts' AND (storage.foldername(name))[1]=(select auth.uid())::text AND NOT EXISTS (SELECT 1 FROM public.premium_requests WHERE receipt_path=name));
CREATE TABLE public.exercise_sessions (user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE, day date NOT NULL, kind text NOT NULL CHECK(kind IN('walk','run','cycle')), status text NOT NULL CHECK(status IN('running','paused','stopped','completed','skipped')), elapsed_seconds numeric NOT NULL DEFAULT 0 CHECK(elapsed_seconds>=0), running_since timestamptz, goal_seconds integer NOT NULL CHECK(goal_seconds>=0), kcal_per_second numeric NOT NULL CHECK(kcal_per_second>0), PRIMARY KEY(user_id,day));
GRANT SELECT ON public.exercise_sessions TO authenticated;
GRANT ALL ON public.exercise_sessions TO service_role;
ALTER TABLE public.exercise_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY exercise_owner_read ON public.exercise_sessions FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE OR REPLACE FUNCTION public.exercise_action(_action text, _kind text DEFAULT 'walk') RETURNS public.exercise_sessions LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.profiles; s public.exercise_sessions; d date := (now() AT TIME ZONE 'Asia/Tashkent')::date; excess numeric; rate numeric;
BEGIN
 SELECT * INTO p FROM public.profiles WHERE user_id=auth.uid() FOR UPDATE;
 IF p.user_id IS NULL OR p.plan<>'premium' THEN RAISE EXCEPTION 'PREMIUM_REQUIRED'; END IF;
 IF _action NOT IN('start','pause','stop','complete','skip') OR _kind NOT IN('walk','run','cycle') THEN RAISE EXCEPTION 'INVALID_ACTION'; END IF;
 SELECT GREATEST(0,COALESCE(sum(kcal),0)-p.daily_kcal_target) INTO excess FROM public.meals WHERE user_id=p.user_id AND (created_at AT TIME ZONE 'Asia/Tashkent')::date=d;
 SELECT * INTO s FROM public.exercise_sessions WHERE user_id=p.user_id AND day=d FOR UPDATE;
 IF s.user_id IS NULL THEN
  rate := (CASE _kind WHEN 'walk' THEN 3.5 WHEN 'run' THEN 8 ELSE 6 END)*3.5*p.weight_kg/12000;
  INSERT INTO public.exercise_sessions(user_id,day,kind,status,goal_seconds,kcal_per_second) VALUES(p.user_id,d,_kind,'stopped',ceil(excess/rate),rate) RETURNING * INTO s;
 END IF;
 IF s.status='running' THEN s.elapsed_seconds := LEAST(s.goal_seconds,s.elapsed_seconds+GREATEST(0,extract(epoch FROM now()-s.running_since))); END IF;
 s.running_since := NULL;
 IF _action='start' THEN
  IF s.elapsed_seconds=0 THEN s.kind:=_kind; s.kcal_per_second:=(CASE _kind WHEN 'walk' THEN 3.5 WHEN 'run' THEN 8 ELSE 6 END)*3.5*p.weight_kg/12000; END IF;
  s.goal_seconds:=ceil(excess/s.kcal_per_second);
  IF s.elapsed_seconds>=s.goal_seconds THEN s.status:='completed'; ELSE s.status:='running'; s.running_since:=now(); END IF;
 ELSIF _action='complete' THEN
  IF s.elapsed_seconds<s.goal_seconds THEN RAISE EXCEPTION 'EXERCISE_NOT_FINISHED'; END IF; s.status:='completed';
 ELSIF _action='skip' THEN s.status:='skipped';
 ELSIF _action='pause' THEN s.status:='paused';
 ELSE s.status:='stopped'; END IF;
 UPDATE public.exercise_sessions SET kind=s.kind,status=s.status,elapsed_seconds=s.elapsed_seconds,running_since=s.running_since,goal_seconds=s.goal_seconds,kcal_per_second=s.kcal_per_second WHERE user_id=p.user_id AND day=d RETURNING * INTO s;
 RETURN s;
END; $$;
REVOKE EXECUTE ON FUNCTION public.exercise_action(text,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.exercise_action(text,text) TO authenticated,service_role;