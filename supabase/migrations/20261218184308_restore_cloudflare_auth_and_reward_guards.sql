-- Restore the auth trigger omitted from the public-schema backup.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, age_range, phone, role, avatar)
  VALUES (NEW.id, NEW.email,
    coalesce(nullif(NEW.raw_user_meta_data->>'name',''), NEW.raw_user_meta_data->>'full_name',''),
    coalesce(NEW.raw_user_meta_data->>'age_range',''),
    coalesce(NEW.raw_user_meta_data->>'phone',''),
    '',
    coalesce(nullif(NEW.raw_user_meta_data->>'avatar',''),nullif(NEW.raw_user_meta_data->>'avatar_url',''),NEW.raw_user_meta_data->>'picture',''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Use the actual Postgres caller rather than a nullable legacy JWT setting.
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND current_user IN ('authenticated','anon') THEN
    RAISE EXCEPTION 'Not allowed to change role' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION public.prevent_profile_role_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated','anon') AND coalesce(lower(NEW.role),'') NOT IN ('','user') THEN
    NEW.role := NULL;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger functions are not publicly callable RPCs.
REVOKE EXECUTE ON FUNCTION public.handle_new_user(), public.prevent_profile_role_change(), public.prevent_profile_role_insert(), public.unlock_tesouros_achievements(), public.protect_membership(), public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- Keep both reward RPCs restricted to the service role, and leave reading of own rewards intact.
REVOKE EXECUTE ON FUNCTION public.award_verified_activity_points(uuid,text,text,integer), public.apply_coin_event(uuid,text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_verified_activity_points(uuid,text,text,integer), public.apply_coin_event(uuid,text,integer) TO service_role;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.point_events, public.user_points, public.user_achievements, public.coin_transactions, public.coin_wallets, public.user_roles FROM anon, authenticated;
