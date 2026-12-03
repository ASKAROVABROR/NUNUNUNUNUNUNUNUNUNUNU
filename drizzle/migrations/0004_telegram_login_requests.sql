CREATE TABLE public.telegram_login_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 poll_hash text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','consumed')),
 telegram_user jsonb,
 expires_at timestamptz NOT NULL DEFAULT (now() + interval '5 minutes'),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.telegram_login_requests TO service_role;
ALTER TABLE public.telegram_login_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX telegram_login_expiry_idx ON public.telegram_login_requests (expires_at);
COMMENT ON TABLE public.telegram_login_requests IS 'Service-only, expiring one-use Telegram website sign-in challenges. No client Data API grants.';