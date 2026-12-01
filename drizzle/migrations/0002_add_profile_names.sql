ALTER TABLE public.profiles
  ADD COLUMN full_name text NOT NULL DEFAULT '';

CREATE OR REPLACE FUNCTION public.create_nutria_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles(user_id, full_name)
  VALUES (
    NEW.id,
    left(btrim(coalesce(NEW.raw_user_meta_data ->> 'full_name', '')), 80)
  );
  RETURN NEW;
END;
$$;
