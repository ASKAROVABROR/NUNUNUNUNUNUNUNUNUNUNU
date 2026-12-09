DROP POLICY IF EXISTS payment_settings_read ON public.payment_settings;
REVOKE SELECT ON public.payment_settings FROM authenticated;
REVOKE ALL ON public.payment_settings FROM anon;
GRANT ALL ON public.payment_settings TO service_role;