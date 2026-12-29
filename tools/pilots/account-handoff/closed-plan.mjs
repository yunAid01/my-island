// Review only. No remote access, no switch to enable a gate, no commit option.
// Compile existing drafts once. The standalone policy is mutually exclusive.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {boundary} from '../account-server-hints/boundary/plan.mjs'

const read=path=>readFileSync(new URL(path+'.sql',import.meta.url),'utf8').replaceAll('\r\n','\n')
const marker=" IF extended THEN RAISE EXCEPTION 'STOP extended'; END IF;"
const single=boundary.install.split(marker)
if(single.length!==2)throw Error('Review isolation checks')
const header=single[0].slice(single[0].indexOf('DO $scope$'))
const state=read('../account-admission/stage/estates/state')
const base=read('../account-admission/postgres/realtime').match(/create function public\.island_account_rt_allowed_draft\(p_write boolean\)[\s\S]*?\$\$;/g)
if(base?.length!==1)throw Error('Unknown base policy')
const restore=base[0].replace('create function','create or replace function')
// Exclude the optional spatial action RPC and prohibit any asset write in
// this movement-only rehearsal. All drafts run with gates closed.
const checkpoint=read('../account-movement-checkpoint/checkpoint')
 .replace(/-- Optional gate[\s\S]*?(?=revoke all on function public\.island_account_movement_read)/,'')
 .replace(/^.*movement_action_draft.*$/gm,'')
 .replace(/ if p_operation is not null then\n  answer:=[\s\S]*?\n end if;/,
  ' if p_operation is not null or p_assets is not null or p_asset_rev is not null then raise insufficient_privilege;end if;')
if(!checkpoint.includes('p_asset_rev is not null then raise insufficient_privilege')||/movement_action_draft|account_commit_draft/.test(checkpoint))throw Error('Review movement boundary')
const sql=[checkpoint,read('../account-peer-snapshot/projection'),read('../account-quota/quota'),
 read('../account-server-hints/server-mediated'),read('./scene-access')].join('\n')
const tables=['server_hint_ticket','server_hint_gate','movement_checkpoint','quota_guard'].map(t=>'island_account_draft.'+t)
const signatures=[...sql.matchAll(/^revoke all on function ([a-z_.]+\([a-z_.,]*\)) from /gm)].map(m=>m[1])
const bodies=[...sql.matchAll(/^create function ([a-z_.]+)\([\s\S]*?\bas \$\$([\s\S]*?)\$\$;/gm)]
if(bodies.length!==signatures.length||bodies.length!==11)throw Error('Review scope')
const pins=signatures.map(s=>{
 const name=s.split('(')[0],matches=bodies.filter(b=>b[1]===name)
 if(matches.length!==1)throw Error('Review signature')
 return "('"+s+"','"+createHash('sha256').update(matches[0][2]).digest('hex')+"')"
}).join(',\n')
const unused=`end_at IS NOT NULL OR provider_observed_at IS NOT NULL
    OR provider_reset_at IS NOT NULL OR provider_remaining IS NOT NULL OR reserve_margin<>100000 OR
    read_limit+grant_limit+move_limit+auth_limit+message_limit+reads+grants+moves+auth_checks+messages<>0`
const check=(installed,prior=false)=>(prior?header.replace('preparing constant boolean := true;','preparing constant boolean := false;'):header)+`
 IF extended IS DISTINCT FROM ${installed} THEN RAISE EXCEPTION 'STOP shape'; END IF;
 ${state}
 ${installed?`
 IF EXISTS(SELECT FROM (VALUES ${pins}) pin(sig,hash)
  WHERE NOT EXISTS (SELECT FROM pg_proc p WHERE p.oid=to_regprocedure(pin.sig)
  AND p.proowner='postgres'::regrole AND p.prosecdef AND p.proconfig=ARRAY['search_path=""']
  AND encode(sha256(convert_to(replace(p.prosrc,chr(13)||chr(10),chr(10)),'UTF8')),'hex')=pin.hash))
  OR EXISTS(SELECT FROM (VALUES ${tables.map(t=>"('"+t+"')").join(',')}) x(tab)
    WHERE obj_description(to_regclass(x.tab),'pg_class') IS DISTINCT FROM 'account-scene-closed-v1')
  OR (SELECT count(*) FROM island_account_draft.server_hint_gate)<>1
  OR (SELECT count(*) FROM island_account_draft.quota_guard)<>1
  OR EXISTS(SELECT FROM island_account_draft.quota_guard WHERE ${prior?firstClosedWindowMismatch:unused})
 THEN RAISE EXCEPTION 'STOP drift'; END IF;`:`
 IF EXISTS(SELECT FROM pg_policy WHERE polrelid='realtime.messages'::regclass AND polname='island_account_server_hint_write_guard')
 THEN RAISE EXCEPTION 'STOP standalone'; END IF;`}
END
$scope$;
`
// No other spent window, including a successful follow-up, can match this one.
const firstClosedWindowMismatch=`(singleton AND NOT enabled AND mode='verified-preview' AND reserve_margin=100000
    AND end_at BETWEEN timestamptz '2026-12-28 15:33:00Z' AND timestamptz '2026-12-28 15:33:05Z'
    AND clock_timestamp()>=end_at+interval '1 hour'
    AND provider_observed_at BETWEEN end_at-interval '10 minutes' AND end_at-interval '50 seconds'
    AND provider_reset_at=timestamptz '2027-01-18 10:00:00Z' AND provider_remaining BETWEEN 100040 AND 2000000
    AND (read_limit,grant_limit,move_limit,message_limit,auth_limit)=(5,3,6,29,14)
    AND (reads,grants,moves,messages,auth_checks)=(4,3,5,24,14)) IS DISTINCT FROM TRUE`
export const firstClosedWindow=check(true,true)
const install=sql+'\n'+tables.map(t=>"comment on table "+t+" is 'account-scene-closed-v1';").join('\n')
const revert=['drop policy island_account_server_hint_write_guard on realtime.messages;',restore,
 ...[...signatures].reverse().map(s=>'drop function '+s+';'),...tables.map(t=>'drop table '+t+';')].join('\n')
function plan(before,change,after){
 const text="BEGIN;\nSET LOCAL search_path=pg_catalog;\nSET LOCAL lock_timeout='2s';\nSET LOCAL statement_timeout='30s';\n"+
  check(before)+change+'\n'+(change?check(after):'')+
  "SELECT to_regclass('island_account_draft.server_hint_gate') IS NOT NULL AS installed, "+
  "public.island_account_readiness_draft()->'gameReady' AS game_ready, "+
  "(SELECT enabled FROM island_account_draft.realtime_gate WHERE singleton) AS realtime, "+
  "(SELECT count(*) FROM island_private.save_keys WHERE scope='preview') AS preview_keys, "+
  "(SELECT count(*) FROM island_account_draft.world_state) AS world_states;\nROLLBACK;\n"
 if(/\bcommit;|enabled\s*=\s*true|\bdrop [^;]+ cascade;/i.test(text))throw Error('Review offline transaction')
 return text
}
export const fullPlan=Object.freeze({install:plan(false,install,true),verify:plan(true,'',true),revert:plan(true,revert,false)})
