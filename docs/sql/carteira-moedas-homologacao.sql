-- Executar no SQL Editor do Lemos a Palavra. Nenhum saldo persistirá.
BEGIN;
DO $$
DECLARE u uuid; k text; b bigint; before_balance bigint; expected bigint;
BEGIN
 SELECT id INTO u FROM auth.users ORDER BY created_at LIMIT 1;
 IF u IS NULL THEN RAISE EXCEPTION 'Nenhuma conta disponível para teste'; END IF;
 SELECT balance INTO before_balance FROM public.coin_wallets WHERE user_id=u;
 expected:=coalesce(before_balance,15);
 k:='homologacao:'||gen_random_uuid()::text;
 b:=public.apply_coin_event(u,k,5);
 IF b<>expected+5 THEN RAISE EXCEPTION 'Falha no crédito'; END IF;
 IF public.apply_coin_event(u,k,5)<>b THEN RAISE EXCEPTION 'Crédito duplicado'; END IF;
 IF public.apply_coin_event(u,k||':debito',-3)<>b-3 THEN RAISE EXCEPTION 'Falha no débito'; END IF;
 BEGIN
  PERFORM public.apply_coin_event(u,k||':excesso',-2147483647);
  RAISE EXCEPTION 'Débito excessivo aceito';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM<>'Saldo insuficiente' THEN RAISE; END IF;
 END;
 IF has_function_privilege('authenticated','public.apply_coin_event(uuid,text,integer)','EXECUTE') OR has_function_privilege('anon','public.apply_coin_event(uuid,text,integer)','EXECUTE') THEN RAISE EXCEPTION 'RPC exposta'; END IF;
 IF has_table_privilege('authenticated','public.coin_wallets','UPDATE') OR has_table_privilege('authenticated','public.coin_transactions','INSERT') THEN RAISE EXCEPTION 'Escrita direta exposta'; END IF;
END $$;
SELECT 'Crédito, repetição, débito, saldo insuficiente e privilégios: OK' AS resultado;
ROLLBACK;
