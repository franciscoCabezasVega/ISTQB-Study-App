-- =============================================================
-- Crea automáticamente el perfil en public.users al crearse un usuario en auth.users.
--
-- Antes el perfil lo insertaba solo AuthService.signup(). Los usuarios creados fuera de
-- la API (dashboard de Supabase, invitaciones, import) quedaban sin perfil y el login
-- fallaba en silencio ("Failed to fetch user data").
-- =============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, language, theme, timezone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1)),
    'es',
    'system',
    'UTC'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Solo la ejecuta el trigger; nadie la llama por RPC.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Rellena perfiles de usuarios que ya existían sin él.
INSERT INTO public.users (id, email, full_name, language, theme, timezone)
SELECT au.id,
       au.email,
       COALESCE(NULLIF(btrim(au.raw_user_meta_data ->> 'full_name'), ''), split_part(au.email, '@', 1)),
       'es', 'system', 'UTC'
FROM auth.users au
WHERE NOT EXISTS (SELECT 1 FROM public.users u WHERE u.id = au.id)
ON CONFLICT (id) DO NOTHING;
