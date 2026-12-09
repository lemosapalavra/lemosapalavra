-- Preparação isolada da carteira. Não importa saldos locais nem altera XP.
BEGIN;
CREATE TABLE public.coin_wallets (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 balance bigint NOT NULL DEFAULT 0 CHECK (balance >= 0)
);
CREATE TABLE public.coin_transactions (
 user_id uuid NOT NULL REFERENCES public.coin_wallets(user_id) ON DELETE CASCADE,
 event_key text NOT NULL CHECK (length(event_key) BETWEEN 1 AND 200),
 delta integer NOT NULL CHECK (delta <> 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id,event_key)
);
ALTER TABLE public.coin_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.coin_wallets,public.coin_transactions FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.coin_wallets,public.coin_transactions TO authenticated;
GRANT SELECT,INSERT,UPDATE ON public.coin_wallets TO service_role;
GRANT SELECT,INSERT ON public.coin_transactions TO service_role;
CREATE POLICY coin_wallet_own ON public.coin_wallets FOR SELECT TO authenticated USING ((select auth.uid())=user_id);
CREATE POLICY coin_transactions_own ON public.coin_transactions FOR SELECT TO authenticated USING ((select auth.uid())=user_id);
-- Somente backend confiável: validar atividade e valor antes de chamar.
CREATE FUNCTION public.apply_coin_event(p_user uuid,p_key text,p_delta integer)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE v_balance bigint; v_delta integer;
BEGIN
 IF p_user IS NULL OR p_key IS NULL OR length(p_key) NOT BETWEEN 1 AND 200 OR p_key='initial:v1' OR p_delta IS NULL OR p_delta=0 THEN RAISE EXCEPTION 'Evento inválido'; END IF;
 INSERT INTO public.coin_wallets(user_id,balance) VALUES(p_user,0) ON CONFLICT DO NOTHING;
 SELECT balance INTO STRICT v_balance FROM public.coin_wallets WHERE user_id=p_user FOR UPDATE;
 INSERT INTO public.coin_transactions(user_id,event_key,delta) VALUES(p_user,'initial:v1',15) ON CONFLICT DO NOTHING;
 IF FOUND THEN v_balance:=v_balance+15; END IF;
 SELECT delta INTO v_delta FROM public.coin_transactions WHERE user_id=p_user AND event_key=p_key;
 IF FOUND THEN
  IF v_delta<>p_delta THEN RAISE EXCEPTION 'Evento incompatível'; END IF;
  RETURN v_balance;
 END IF;
 IF v_balance+p_delta<0 THEN RAISE EXCEPTION 'Saldo insuficiente'; END IF;
 INSERT INTO public.coin_transactions(user_id,event_key,delta) VALUES(p_user,p_key,p_delta);
 UPDATE public.coin_wallets SET balance=v_balance+p_delta WHERE user_id=p_user RETURNING balance INTO v_balance;
 RETURN v_balance;
END; $$;
REVOKE ALL ON FUNCTION public.apply_coin_event(uuid,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_coin_event(uuid,text,integer) TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
