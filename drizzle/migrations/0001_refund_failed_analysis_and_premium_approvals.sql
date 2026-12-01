ALTER TABLE public.premium_requests
  ADD COLUMN status text NOT NULL DEFAULT 'pending',
  ADD COLUMN reviewed_at timestamptz;

ALTER TABLE public.premium_requests
  ADD CONSTRAINT premium_requests_status_check CHECK (status IN ('pending', 'approved'));

CREATE INDEX premium_requests_status_created_at_idx
  ON public.premium_requests (status, created_at DESC);

CREATE OR REPLACE FUNCTION public.refund_analysis(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'USER_REQUIRED';
  END IF;

  UPDATE public.analysis_usage
  SET count = GREATEST(count - 1, 0)
  WHERE user_id = _user_id
    AND day = (now() AT TIME ZONE 'Asia/Tashkent')::date
    AND count > 0;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.refund_analysis(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_analysis(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.approve_premium_request(_request_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  _owner_id uuid;
BEGIN
  SELECT user_id INTO _owner_id
  FROM public.premium_requests
  WHERE id = _request_id
  FOR UPDATE;

  IF _owner_id IS NULL THEN
    RAISE EXCEPTION 'REQUEST_NOT_FOUND';
  END IF;

  UPDATE public.profiles
  SET plan = 'premium'
  WHERE user_id = _owner_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;

  UPDATE public.premium_requests
  SET status = 'approved', reviewed_at = now()
  WHERE id = _request_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.approve_premium_request(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.approve_premium_request(uuid) TO service_role;
