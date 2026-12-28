-- Offline transaction fragment. One policy only, gates closed before and after.
DO $scope$
DECLARE
 phase constant text := 'empty';
 preparing constant boolean := true;
 people constant jsonb := '[]';
 seats constant jsonb := $seats$@@seats@@$seats$;
 ids constant uuid[] := ARRAY[]::uuid[];
 homes constant jsonb := '[]';
 starter constant jsonb := '{}';
 extended boolean;
 rel regclass;
 dirty boolean;
 spent integer;
 deadline timestamptz;
 populated boolean;
 opened boolean;
 settled boolean;
 present boolean;
 expected boolean;
BEGIN
 IF current_database()<>'postgres' OR current_user<>'postgres' THEN RAISE EXCEPTION 'STOP operator'; END IF;
 IF (SELECT encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') FROM pg_control_system())
   IS DISTINCT FROM '@@cluster@@' THEN RAISE EXCEPTION 'STOP staging fingerprint'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('island-empty-staging-bootstrap-v1'));
 -- Exclude policy DDL between ownership check and exact revert.
 LOCK TABLE realtime.messages IN SHARE UPDATE EXCLUSIVE MODE NOWAIT;
 IF (SELECT count(*) FROM pg_roles r JOIN pg_class c ON c.oid='realtime.messages'::regclass
   WHERE r.rolname IN ('anon','authenticated') AND NOT r.rolsuper AND NOT r.rolbypassrls
    AND NOT pg_has_role(r.oid,c.relowner,'MEMBER'))<>2
  THEN RAISE EXCEPTION 'STOP role'; END IF;
 @@guard@@
 IF extended THEN RAISE EXCEPTION 'STOP extended'; END IF;
 @@state@@
 FOR pass IN 1..2 LOOP
  expected:=CASE WHEN pass=1 THEN @@before@@ ELSE @@after@@ END;
  SELECT EXISTS (SELECT FROM pg_policy WHERE polrelid='realtime.messages'::regclass
    AND polname='island_account_server_hint_write_guard') INTO present;
  IF present IS DISTINCT FROM expected OR (present AND NOT EXISTS (
   SELECT FROM pg_policy p WHERE p.polrelid='realtime.messages'::regclass
    AND p.polname='island_account_server_hint_write_guard' AND NOT p.polpermissive
    AND p.polcmd='a' AND p.polroles=ARRAY[0::oid] AND p.polqual IS NULL
    AND obj_description(p.oid,'pg_policy')='island-v2-isolated-write-check-1'
    AND btrim(pg_get_expr(p.polwithcheck,p.polrelid),chr(10))=
     'CASE' || chr(10) || $rule$    WHEN ((COALESCE(topic, ''::text) ~~ 'island-member-v2:%'::text) OR (COALESCE(realtime.topic(), ''::text) ~~ 'island-member-v2:%'::text)) THEN false$rule$
     || chr(10) || '    ELSE true' || chr(10) || 'END'
  )) THEN RAISE EXCEPTION 'STOP policy'; END IF;
  EXIT WHEN pass=2;
  @@change@@
 END LOOP;
EXCEPTION WHEN OTHERS THEN
 IF SQLSTATE='P0001' AND SQLERRM ~ '^STOP [A-Za-z ]{1,32}$' THEN RAISE; END IF;
 RAISE EXCEPTION 'STOP transaction';
END
$scope$;
SELECT EXISTS (SELECT FROM pg_policy WHERE polrelid='realtime.messages'::regclass
 AND polname='island_account_server_hint_write_guard') AS write_guard,
 (SELECT count(*) FROM island_private.save_keys WHERE scope='preview') AS preview_keys,
 (SELECT count(*) FROM island_account_draft.world_state) AS world_states,
 (SELECT enabled FROM island_account_draft.realtime_gate WHERE singleton) AS realtime,
 public.island_account_readiness_draft()->'gameReady' AS game_ready;
ROLLBACK;
