-- Operator only, mlmbhuvndgqysjeqlehm. Run the whole file on a fresh connection.
-- Dry run by default. See login-bucket-reset.md for approval and recovery.
BEGIN;
SET LOCAL search_path = pg_catalog;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '20s';
DO $guard$
DECLARE
  operation constant text := 'repair'; -- repair | verify | restore | verify-original
  signature constant text := 'public.island_account_login_attempt_draft(text,text)';
  old_line constant text := $old$delete from island_account_draft.login_buckets;$old$;
  new_line constant text := $new$delete from island_account_draft.login_buckets where kind in ('account','client');$new$;
  old_hash constant text := 'b163de336753bff2bf70fc1cbbdf0dfdc085f36c75edb56684b84672c55cb8d4';
  new_hash constant text := '9425bd877799331e2b302442b2c9911c5dfc47039e34fa7692085af00357feb9';
  target oid;
  fn pg_proc%rowtype;
  original_metadata jsonb;
  replacement text;
  from_line text;
  to_line text;
  expected text;
BEGIN
  IF operation NOT IN ('repair','verify','restore','verify-original') OR operation IS NULL
     OR current_user <> 'postgres' OR current_database() <> 'postgres' THEN
    RAISE EXCEPTION 'STOP operator or operation';
  END IF;
  IF (SELECT encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') FROM pg_control_system())
     IS DISTINCT FROM '785b1a33c28c655f1d61a729df747bd126d579e01303f380d577e02d23780601' THEN
    RAISE EXCEPTION 'STOP staging fingerprint';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('island-empty-staging-bootstrap-v1'));
  LOCK TABLE island_account_draft.accounts, island_account_draft.memberships, island_account_draft.worlds,
    island_account_draft.roster, island_account_draft.roster_accounts, island_account_draft.sessions,
    island_account_draft.leases, island_account_draft.personal_progress, island_account_draft.estates,
    island_account_draft.receipts, island_account_draft.world_state, island_account_draft.realtime_gate,
    island_account_draft.realtime_grants, island_account_draft.login_gate, island_account_draft.login_buckets,
    island_private.save_keys, island_private.profiles IN SHARE MODE NOWAIT;

  target := to_regprocedure(signature);
  IF target IS NULL OR (SELECT count(*) FROM pg_proc WHERE pronamespace='public'::regnamespace
       AND proname='island_account_login_attempt_draft') <> 1 THEN
    RAISE EXCEPTION 'STOP target signature';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='island_account_draft.login_buckets'::regclass
      AND contype='c' AND convalidated AND pg_get_expr(conbin,conrelid) =
        $kind$(kind = ANY (ARRAY['account'::text, 'client'::text]))$kind$)
    OR NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid='island_account_draft.login_buckets'::regclass
      AND attname='kind' AND attnotnull AND NOT attisdropped AND atttypid='text'::regtype)
    OR EXISTS (SELECT FROM pg_class WHERE oid IN ('island_account_draft.login_buckets'::regclass,
       'island_account_draft.login_gate'::regclass,'island_account_draft.accounts'::regclass)
       AND (NOT relrowsecurity OR relkind <> 'r')) THEN
    RAISE EXCEPTION 'STOP bucket constraint or RLS';
  END IF;
  expected := CASE WHEN operation IN ('repair','verify-original') THEN old_hash ELSE new_hash END;
  FOR pass IN 1..2 LOOP
    IF EXISTS (SELECT FROM pg_class c CROSS JOIN pg_roles r
      WHERE c.oid IN ('island_account_draft.login_buckets'::regclass,'island_account_draft.login_gate'::regclass,
                     'island_account_draft.accounts'::regclass)
        AND r.rolname IN ('anon','authenticated','service_role')
        AND (has_table_privilege(r.oid,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
             OR has_any_column_privilege(r.oid,c.oid,'SELECT,INSERT,UPDATE,REFERENCES'))) THEN
      RAISE EXCEPTION 'STOP direct access';
    END IF;
    -- No legacy key material, account identity or request content is selected.
    IF (SELECT count(*) FROM island_private.save_keys) <> 1
       OR NOT EXISTS (SELECT FROM island_private.save_keys WHERE scope='preview')
       OR EXISTS (SELECT FROM island_private.profiles) OR EXISTS (SELECT FROM auth.users)
       OR EXISTS (SELECT FROM storage.buckets) THEN RAISE EXCEPTION 'STOP legacy state'; END IF;
    IF (SELECT count(*) FROM island_account_draft.roster_accounts) <> 9
       OR (SELECT count(*) FROM island_account_draft.roster) <> 15
       OR (SELECT count(*) FROM island_account_draft.worlds) <> 4
       OR EXISTS (SELECT FROM island_account_draft.worlds WHERE enabled IS NOT FALSE)
       OR (SELECT count(*) FROM island_account_draft.world_state) <> 4
       OR (SELECT count(*) FROM island_account_draft.world_state WHERE revision=0 AND state='{}'::jsonb) <> 4
       OR (SELECT enabled FROM island_account_draft.realtime_gate WHERE singleton) IS DISTINCT FROM false
       OR (SELECT attempts FROM island_account_draft.login_gate WHERE singleton) IS DISTINCT FROM 0
       OR EXISTS (SELECT FROM island_account_draft.accounts) OR EXISTS (SELECT FROM island_account_draft.memberships)
       OR EXISTS (SELECT FROM island_account_draft.sessions) OR EXISTS (SELECT FROM island_account_draft.leases)
       OR EXISTS (SELECT FROM island_account_draft.personal_progress) OR EXISTS (SELECT FROM island_account_draft.estates)
       OR EXISTS (SELECT FROM island_account_draft.receipts) OR EXISTS (SELECT FROM island_account_draft.login_buckets)
       OR EXISTS (SELECT FROM island_account_draft.realtime_grants) THEN RAISE EXCEPTION 'STOP fixture state'; END IF;

    SELECT * INTO STRICT fn FROM pg_proc WHERE oid=target;
    IF fn.proowner <> 'postgres'::regrole OR fn.prokind <> 'f' OR fn.prolang <> (SELECT oid FROM pg_language WHERE lanname='plpgsql')
       OR NOT fn.prosecdef OR fn.proconfig IS DISTINCT FROM ARRAY['search_path=""']
       OR fn.prorettype <> 'jsonb'::regtype OR fn.proargnames IS DISTINCT FROM ARRAY['p_login','p_client_hash']
       OR fn.proargmodes IS NOT NULL OR fn.pronargdefaults <> 0 OR fn.proretset OR fn.proisstrict OR fn.proleakproof
       OR fn.provolatile <> 'v' OR fn.proparallel <> 'u' OR fn.procost <> 100 OR fn.prosupport <> 0 THEN
      RAISE EXCEPTION 'STOP function security or signature';
    END IF;
    IF cardinality(fn.proacl) IS DISTINCT FROM 2
       OR NOT fn.proacl @> ARRAY['postgres=X/postgres','service_role=X/postgres']::aclitem[]
       OR NOT has_function_privilege('service_role',target,'EXECUTE')
       OR has_function_privilege('service_role',target,'EXECUTE WITH GRANT OPTION')
       OR has_function_privilege('anon',target,'EXECUTE') OR has_function_privilege('authenticated',target,'EXECUTE') THEN
      RAISE EXCEPTION 'STOP execution privileges';
    END IF;
    IF encode(sha256(convert_to(replace(fn.prosrc,E'\r\n',E'\n'),'UTF8')),'hex') IS DISTINCT FROM expected THEN
      RAISE EXCEPTION 'STOP function body';
    END IF;
    IF pass=2 THEN
      IF to_regprocedure(signature)::oid IS DISTINCT FROM target OR fn.prosrc IS DISTINCT FROM replacement
         OR (to_jsonb(fn)-'prosrc') IS DISTINCT FROM original_metadata THEN
        RAISE EXCEPTION 'STOP replacement verification';
      END IF;
      EXIT;
    END IF;
    IF operation IN ('verify','verify-original') THEN EXIT; END IF;
    original_metadata := to_jsonb(fn)-'prosrc';
    from_line := CASE WHEN operation='repair' THEN old_line ELSE new_line END;
    to_line := CASE WHEN operation='repair' THEN new_line ELSE old_line END;
    expected := CASE WHEN operation='repair' THEN new_hash ELSE old_hash END;
    replacement := replace(fn.prosrc,from_line,to_line);
    IF encode(sha256(convert_to(replace(replacement,E'\r\n',E'\n'),'UTF8')),'hex') IS DISTINCT FROM expected THEN
      RAISE EXCEPTION 'STOP replacement body';
    END IF;
    EXECUTE format($ddl$CREATE OR REPLACE FUNCTION public.island_account_login_attempt_draft(p_login text,p_client_hash text)
      RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS %L$ddl$,replacement);
  END LOOP;
  RAISE NOTICE 'PASS login bucket function checks (%)', operation;
END
$guard$;
ROLLBACK;
