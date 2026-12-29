// Offline SQL only. A closed, spent rehearsal is never silently refilled.
import {firstClosedWindow,fullPlan} from '../account-handoff/closed-plan.mjs'

const verify=fullPlan.verify
const prefix=verify.slice(0,verify.indexOf('DO $scope$'))+"SET LOCAL timezone='UTC';\n"
const pristine=verify.slice(verify.indexOf('DO $scope$'),verify.lastIndexOf('$scope$;')+8)
const archive='island_probe_history.first_window'
const ledger='island_account_draft.quota_guard'
const fields=['end_at','provider_observed_at','provider_reset_at','provider_remaining','mode',
 'read_limit','grant_limit','move_limit','message_limit','auth_limit','reads','grants','moves','messages','auth_checks']
const noController=`
DO $check$ BEGIN
 IF EXISTS(SELECT FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname='island_account_probe_draft')
 OR (SELECT count(*) FROM pg_attribute WHERE attrelid='${ledger}'::regclass AND attnum>0 AND NOT attisdropped)<>${fields.length+3}
 OR public.island_account_scene_access_draft(NULL) IS DISTINCT FROM FALSE
 THEN RAISE EXCEPTION 'STOP scope'; END IF;
END $check$;
`
const absent=`
DO $check$ BEGIN
 IF to_regnamespace('island_probe_history') IS NOT NULL THEN RAISE EXCEPTION 'STOP history exists'; END IF;
END $check$;
`
const present=`
DO $check$ BEGIN
 IF NOT EXISTS(SELECT FROM pg_namespace n JOIN pg_class c ON c.relnamespace=n.oid
  WHERE c.oid=to_regclass('${archive}') AND c.relkind='r' AND c.relrowsecurity
   AND n.nspowner='postgres'::regrole AND c.relowner='postgres'::regrole)
 THEN RAISE EXCEPTION 'STOP history absent'; END IF;
 LOCK TABLE ${archive} IN SHARE MODE NOWAIT;
 IF EXISTS(SELECT FROM pg_roles r WHERE rolname IN ('anon','authenticated','service_role') AND
   (has_schema_privilege(r.oid,'island_probe_history','USAGE,CREATE')
    OR has_table_privilege(r.oid,'${archive}','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    OR has_any_column_privilege(r.oid,'${archive}','SELECT,INSERT,UPDATE,REFERENCES')))
  OR (SELECT count(*) FROM ${archive})<>1
  OR NOT EXISTS(SELECT FROM ${archive} WHERE singleton AND prior->>'messages'='24')
 THEN RAISE EXCEPTION 'STOP history access'; END IF;
END $check$;
`
const same=`
DO $check$ BEGIN
 IF (SELECT prior FROM ${archive}) IS DISTINCT FROM (SELECT to_jsonb(q) FROM ${ledger} q)
 THEN RAISE EXCEPTION 'STOP history differs'; END IF;
END $check$;
`
const preserve=`
CREATE SCHEMA island_probe_history AUTHORIZATION postgres;
REVOKE ALL ON SCHEMA island_probe_history FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE ${archive}(singleton boolean PRIMARY KEY CHECK(singleton),prior jsonb NOT NULL);
ALTER TABLE ${archive} ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ${archive} FROM PUBLIC,anon,authenticated,service_role;
INSERT INTO ${archive} SELECT singleton,to_jsonb(q) FROM ${ledger} q WHERE singleton;
DO $pin$ BEGIN
 EXECUTE format('ALTER TABLE ${archive} ADD CONSTRAINT original CHECK(prior=%L::jsonb)',
                (SELECT prior::text FROM ${archive}));
END $pin$;
`
const clear=`
UPDATE ${ledger} SET ${fields.map(k=>k+'=DEFAULT').join(',')}
 WHERE singleton AND NOT enabled AND mode='verified-preview';
`
const restore=`
UPDATE ${ledger} SET (${fields.join(',')})=(SELECT ${fields.map(k=>'p.'+k).join(',')}
 FROM ${archive} a, LATERAL jsonb_populate_record(NULL::${ledger},a.prior) p)
 WHERE singleton AND NOT enabled AND mode='closed';
`
const report=`
SELECT (SELECT prior->'messages' FROM ${archive}) AS archived_reservations,
 messages AS current_reservations,enabled AS open,public.island_account_scene_access_draft(NULL) AS scene
 FROM ${ledger} WHERE singleton;
ROLLBACK;
`
export const history=Object.freeze({
 archive:prefix+firstClosedWindow+noController+absent+preserve+present+same+clear+pristine+report,
 archived:prefix+pristine+noController+present+report,
 restore:prefix+pristine+noController+present+restore+firstClosedWindow+same+report
})
