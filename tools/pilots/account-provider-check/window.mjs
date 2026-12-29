import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fingerprint} from '../account-admission/stage/fixture.mjs'
import {guard,validateSet} from './policy.mjs'

const hash=s=>createHash('sha256').update(s).digest('hex')
const signature='public.island_account_probe_draft(text,text,bigint,bigint,integer)'
const header=`BEGIN;
SET LOCAL search_path=pg_catalog;
SET LOCAL lock_timeout='2s';
SET LOCAL statement_timeout='20s';
DO $operator$
BEGIN
 IF current_database()<>'postgres' OR current_user<>'postgres' OR
  (SELECT encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') FROM pg_control_system())
   IS DISTINCT FROM '${fingerprint}' THEN RAISE EXCEPTION 'STOP scope'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('island-empty-staging-bootstrap-v1'));
`
export function windowFiles({manifest:m,files}){
 validateSet(m)
 const digest=hash(m.accounts.map(a=>a.login+a.id).join(','))
 const body=readFileSync(new URL('probe.sql',import.meta.url),'utf8').replaceAll('\r\n','\n')
  .replace('@@run@@',m.run).replace('@@digest@@',digest)
 const pin=`IF NOT EXISTS (SELECT FROM pg_proc p WHERE p.oid=to_regprocedure('${signature}')
  AND p.prosecdef AND p.proowner='postgres'::regrole AND p.proconfig=ARRAY['search_path=""']
  AND encode(sha256(convert_to(replace(p.prosrc,chr(13)||chr(10),chr(10)),'UTF8')),'hex')='${hash(body)}'
  AND cardinality(p.proacl)=2 AND p.proacl @> ARRAY['postgres=X/postgres','service_role=X/postgres']::aclitem[])
 THEN RAISE EXCEPTION 'STOP operator'; END IF;`
 guard(/ROLLBACK;\s*$/.test(files.ready))
 const arm=files.ready.replace(/ROLLBACK;\s*$/,'')+`
DO $check$ BEGIN
 IF to_regclass('island_account_draft.server_hint_gate') IS NULL
  OR EXISTS(SELECT FROM pg_proc WHERE proname='island_account_probe_draft' AND pronamespace='public'::regnamespace)
  OR EXISTS(SELECT FROM island_account_draft.quota_guard WHERE end_at IS NOT NULL OR provider_observed_at IS NOT NULL)
 THEN RAISE EXCEPTION 'STOP installation'; END IF;
END $check$;
CREATE FUNCTION public.island_account_probe_draft(p_op text,p_run text,p_observed bigint,p_reset bigint,p_left integer)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $probe$${body}$probe$;
REVOKE ALL ON FUNCTION ${signature} FROM public,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION ${signature} TO service_role;
DO $pin$ BEGIN ${pin} END $pin$;
UPDATE island_account_draft.quota_guard SET end_at=clock_timestamp()+interval '15 minutes' WHERE singleton;
NOTIFY pgrst, 'reload schema';
SELECT true AS armed, public.island_account_scene_access_draft(null) AS open;
ROLLBACK;
`
 const armed=files.ready.replace(/ROLLBACK;\s*$/,'')+`
DO $pin$ BEGIN
 ${pin}
 IF NOT EXISTS(SELECT FROM island_account_draft.quota_guard WHERE singleton AND NOT enabled
  AND mode='closed' AND end_at BETWEEN clock_timestamp()+interval '1 minute' AND clock_timestamp()+interval '15 minutes'
  AND provider_observed_at IS NULL AND provider_reset_at IS NULL AND provider_remaining IS NULL)
  OR public.island_account_scene_access_draft(null) IS DISTINCT FROM false
 THEN RAISE EXCEPTION 'STOP window'; END IF;
END $pin$;
SELECT true AS armed, false AS open;
ROLLBACK;
`
 const emergency=header+pin+`
 IF NOT public.island_account_probe_draft('close','${m.run}',0,0,0) THEN RAISE EXCEPTION 'STOP close'; END IF;
END $operator$;
SELECT public.island_account_quota_status_draft()->'state' AS state;
ROLLBACK;
`
 const remove=header+pin+`
 LOCK TABLE island_account_draft.quota_guard IN SHARE ROW EXCLUSIVE MODE NOWAIT;
 IF (SELECT enabled FROM island_account_draft.quota_guard WHERE singleton) IS DISTINCT FROM false
  OR (SELECT enabled FROM island_account_draft.realtime_gate WHERE singleton) IS DISTINCT FROM false
  OR (SELECT enabled FROM island_account_draft.server_hint_gate WHERE singleton) IS DISTINCT FROM false
  OR EXISTS(SELECT FROM island_account_draft.leases WHERE until_at>clock_timestamp())
 THEN RAISE EXCEPTION 'STOP live'; END IF;
END $operator$;
UPDATE island_account_draft.quota_guard SET end_at=NULL
 WHERE singleton AND NOT enabled AND mode='closed' AND provider_observed_at IS NULL
 AND reads+grants+moves+messages+auth_checks=0;
DROP FUNCTION ${signature};
NOTIFY pgrst, 'reload schema';
SELECT to_regprocedure('${signature}') IS NULL AS removed;
ROLLBACK;
`
 return {arm,armed,emergency,remove}
}
