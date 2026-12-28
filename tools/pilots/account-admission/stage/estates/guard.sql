-- PL/pgSQL fragment for prepare.mjs only. No schema installation or key reads.
 LOCK TABLE island_account_draft.accounts,island_account_draft.memberships,island_account_draft.worlds,
  island_account_draft.roster,island_account_draft.roster_accounts,island_account_draft.world_state,
  island_account_draft.personal_progress,island_account_draft.estates,island_account_draft.receipts,
  island_account_draft.sessions,island_account_draft.leases,island_account_draft.login_gate,
  island_account_draft.login_buckets,island_account_draft.realtime_grants,island_account_draft.realtime_gate
  IN SHARE ROW EXCLUSIVE MODE NOWAIT;
 LOCK TABLE island_private.save_keys,island_private.profiles,auth.users,storage.buckets IN SHARE MODE NOWAIT;
 IF (SELECT count(*) FROM island_private.save_keys)<>1
  OR NOT EXISTS (SELECT FROM island_private.save_keys WHERE scope='preview')
  OR EXISTS (SELECT FROM island_private.profiles) OR EXISTS (SELECT FROM auth.users)
  OR EXISTS (SELECT FROM storage.buckets) THEN RAISE EXCEPTION 'STOP isolation'; END IF;
 FOR rel IN SELECT oid::regclass FROM pg_class WHERE relnamespace='island_private'::regnamespace
   AND relname IN ('gardens','world_leases','world_profiles','common_free_fields','common_fixed_gardens','resource_preview')
 LOOP
  EXECUTE format('LOCK TABLE %s IN SHARE MODE NOWAIT',rel);
  EXECUTE format('SELECT EXISTS(SELECT FROM %s)',rel) INTO dirty;
  IF dirty THEN RAISE EXCEPTION 'STOP isolation'; END IF;
 END LOOP;
 IF to_regclass('island_private.hunt_preview_clock') IS NOT NULL THEN
  LOCK TABLE island_private.hunt_preview_clock,island_private.hunt_preview_roles,
    island_private.hunt_preview_monsters IN SHARE MODE NOWAIT;
  IF NOT EXISTS (SELECT FROM island_private.hunt_preview_clock WHERE singleton AND revision=0 AND available_at=0)
   OR (SELECT count(*) FROM island_private.hunt_preview_roles WHERE sequence=0 AND last_attack=0
       AND last_region IS NULL AND last_slot IS NULL AND last_generation IS NULL AND pending=ARRAY[0,0,0,0]::bigint[])<>4
   OR EXISTS (SELECT FROM island_private.hunt_preview_monsters WHERE hp<>maximum OR generation<>0
       OR dead_until<>0 OR contributors<>0 OR bonus_mask<>0) THEN RAISE EXCEPTION 'STOP isolation'; END IF;
 END IF;
 extended:=to_regclass('island_account_draft.server_hint_gate') IS NOT NULL;
 IF extended THEN
  LOCK TABLE island_account_draft.movement_checkpoint,island_account_draft.server_hint_gate,
   island_account_draft.server_hint_ticket,island_account_draft.quota_guard IN SHARE ROW EXCLUSIVE MODE NOWAIT;
 END IF;
 IF (SELECT count(*) FROM pg_class WHERE relnamespace='island_account_draft'::regnamespace AND relkind IN ('r','p','f'))
      <> (CASE WHEN extended THEN 19 ELSE 15 END)
  OR EXISTS (SELECT FROM pg_class WHERE relnamespace='island_account_draft'::regnamespace AND relkind IN ('r','p','f')
             AND (relkind<>'r' OR NOT relrowsecurity OR relowner<>'postgres'::regrole))
  OR EXISTS (SELECT FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid
             WHERE c.relnamespace='island_account_draft'::regnamespace AND NOT t.tgisinternal)
  OR EXISTS (SELECT FROM pg_constraint f JOIN pg_class c ON c.oid=f.confrelid
             WHERE f.contype='f' AND c.relnamespace='island_account_draft'::regnamespace AND f.connamespace<>c.relnamespace)
  OR EXISTS (SELECT FROM pg_class c CROSS JOIN pg_roles r WHERE c.relnamespace='island_account_draft'::regnamespace
    AND c.relkind IN ('r','v') AND r.rolname IN ('anon','authenticated','service_role')
    AND (has_table_privilege(r.oid,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
     OR has_any_column_privilege(r.oid,c.oid,'SELECT,INSERT,UPDATE,REFERENCES')))
  THEN RAISE EXCEPTION 'STOP access'; END IF;
 IF EXISTS (SELECT FROM pg_proc p WHERE p.pronamespace='public'::regnamespace
   AND p.proname ~ '^island_account_.*_draft$' AND p.proname<>'island_account_rt_allowed_draft'
   AND (NOT p.prosecdef OR p.proowner<>'postgres'::regrole OR p.proconfig IS DISTINCT FROM ARRAY['search_path=""']
    OR cardinality(p.proacl) IS DISTINCT FROM 2
    OR NOT p.proacl @> ARRAY['postgres=X/postgres','service_role=X/postgres']::aclitem[]
    OR has_function_privilege('anon',p.oid,'EXECUTE') OR has_function_privilege('authenticated',p.oid,'EXECUTE')))
  THEN RAISE EXCEPTION 'STOP RPC'; END IF;
 -- Pin the reviewed login reset, readiness and both closed transport contracts.
 IF EXISTS (SELECT FROM (VALUES
    ('island_account_login_attempt_draft','9425bd877799331e2b302442b2c9911c5dfc47039e34fa7692085af00357feb9'),
    ('island_account_readiness_draft','c99612c7c91d21162d557b42b365f1d6e3b10131cee1ed853cad3676b6e30563'),
    ('island_account_rt_grant_draft','ed6657ef3b8c489eaffdfec3af4840fb239373cba5078bdc45772fcf07312e69'),
    ('island_account_rt_allowed_draft',CASE WHEN extended THEN 'd50d8a6c358994be5f2e373800892ba528bd8ef2b1a1e046199e43f2218a1a34'
     ELSE '1e9dd83d1faf02c6f9fccb8349025f465f7dd3cf99222c80a4d1f6bb047ad6f7' END)
  ) want(fn,body) WHERE (SELECT count(*) FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname=fn)<>1
  OR NOT EXISTS (SELECT FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname=fn
   AND p.prosecdef AND p.proowner='postgres'::regrole AND p.proconfig=ARRAY['search_path=""']
   AND encode(sha256(convert_to(replace(p.prosrc,chr(13)||chr(10),chr(10)),'UTF8')),'hex')=body
   AND (fn<>'island_account_rt_allowed_draft' OR (cardinality(p.proacl)=3 AND
     p.proacl @> ARRAY['postgres=X/postgres','anon=X/postgres','authenticated=X/postgres']::aclitem[]))))
  THEN RAISE EXCEPTION 'STOP RPC'; END IF;
 IF (SELECT enabled FROM island_account_draft.realtime_gate WHERE singleton) IS DISTINCT FROM false
   OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='realtime.messages'::regclass)
   OR EXISTS (SELECT FROM (VALUES
     ('island_account_rt_draft_read_guard','SELECT','false'),
     ('island_account_rt_draft_write_guard','INSERT','true'),
     ('island_account_server_hint_write_guard','INSERT',NULL)
    ) guard(pol,command,writing) WHERE (extended OR writing IS NOT NULL) AND NOT EXISTS (
     SELECT FROM pg_policies WHERE schemaname='realtime' AND tablename='messages' AND policyname=pol
      AND permissive='RESTRICTIVE' AND cmd=command AND roles=ARRAY['public']::name[]
      AND btrim(coalesce(qual,with_check),chr(10))=
       'CASE' || chr(10) || $prefix$    WHEN ((COALESCE(topic, ''::text) ~~ 'island-member-v2:%'::text) OR (COALESCE(realtime.topic(), ''::text) ~~ 'island-member-v2:%'::text)) THEN $prefix$
       || CASE WHEN writing IS NULL THEN 'false' ELSE
       $check$((extension = 'broadcast'::text) AND (topic = realtime.topic()) AND ( SELECT public.island_account_rt_allowed_draft($check$
       || writing || ') AS island_account_rt_allowed_draft))' END
       || chr(10) || '    ELSE true' || chr(10) || 'END'))
   THEN RAISE EXCEPTION 'STOP transport'; END IF;
