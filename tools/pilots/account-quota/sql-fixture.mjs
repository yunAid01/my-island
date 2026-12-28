import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {localServerHintFixture} from '../account-server-hints/sql-fixture.mjs'
import {AccountRpcError} from '../../../server/account-preview-rpc.js'
// Disposable synthetic fixture only; operator changes are not service RPCs.
export async function localQuotaFixture(db,{serverHintPilot=false}={}){
 const one=async(sql,args)=>Object.values((await db.query(sql,args)).rows[0])[0]
 await db.exec(await readFile(new URL('./quota.sql',import.meta.url),'utf8'))
 for(const role of ['anon','authenticated','service_role']){
  assert.equal(await one("select has_table_privilege($1,'island_account_draft.quota_guard','select')",[role]),false)
  assert.equal(await one("select has_table_privilege($1,'island_account_draft.quota_guard','update')",[role]),false)
  for(const n of ['quota_reserve','quota_status'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname=$2",[role,'island_account_'+n+'_draft']),role==='service_role')
 }
 const server=serverHintPilot?await localServerHintFixture(db):null
 const presets={
  scene:"enabled=true,mode='synthetic',end_at=clock_timestamp()+interval '10 minutes',read_limit=10,grant_limit=6,move_limit=8,message_limit=40,auth_limit=30",
  server:"enabled=true,mode='synthetic',end_at=clock_timestamp()+interval '10 minutes',read_limit=30,grant_limit=10,move_limit=10,message_limit=39,auth_limit=50",
  synthetic:"enabled=true,mode='synthetic',end_at=clock_timestamp()+interval '10 minutes',read_limit=4,grant_limit=2,move_limit=5,message_limit=19,auth_limit=10",
  unknown:"enabled=true,mode='verified-preview',end_at=clock_timestamp()+interval '10 minutes',provider_observed_at=null,provider_reset_at=null,provider_remaining=null",
  stale:"enabled=true,mode='verified-preview',end_at=clock_timestamp()+interval '10 minutes',provider_observed_at=clock_timestamp()-interval '16 minutes',provider_reset_at=clock_timestamp()+interval '1 day',provider_remaining=500000",
  low:"enabled=true,mode='verified-preview',end_at=clock_timestamp()+interval '10 minutes',provider_observed_at=clock_timestamp(),provider_reset_at=clock_timestamp()+interval '1 day',provider_remaining=100001",
  expired:"enabled=true,mode='synthetic',end_at=clock_timestamp()-interval '1 second'",
  verified:"enabled=true,mode='verified-preview',end_at=clock_timestamp()+interval '10 minutes',provider_observed_at=clock_timestamp(),provider_reset_at=clock_timestamp()+interval '1 day',provider_remaining=500000",
 }
 // In-memory SQL fixture only. Counts are derived from the replayed path,
 // one checkpoint per sword strike and one new login per seat. No provider mode.
 if(serverHintPilot&&!process.env.VERCEL&&!process.env.VERCEL_ENV&&process.env.NODE_ENV!=='production'){
  for(const [size,moves] of [[2,44],[4,78],[5,95]]){
   const grants=16*size
   presets['voyage'+size]="enabled=true,mode='synthetic',end_at=clock_timestamp()+interval '10 minutes',"+
    'read_limit='+(moves*size+grants)+',grant_limit='+grants+',move_limit='+moves+',message_limit='+moves*size+',auth_limit='+grants*size
  }
 }
 return {...server,
  quotaRpc:async(name,args={})=>{
   try{
    if(name==='quota_status'){assert.deepEqual(args,{});return await one('select public.island_account_quota_status_draft()')}
    assert.equal(name,'quota_reserve');const keys=['p_nonce','p_world','p_seat','p_generation','p_kind','p_mode']
    assert.deepEqual(Object.keys(args).sort(),[...keys].sort())
    return await one('select public.island_account_quota_reserve_draft($1,$2,$3::smallint,$4,$5,$6)',keys.map(k=>args[k]))
   }catch(e){throw new AccountRpcError(e.code==='42501'?'denied':'unavailable')}
  },
  // Fixed synthetic cases only; no arbitrary SQL or hosted configuration.
  quotaPreset:async(name)=>{
   assert.ok(Object.hasOwn(presets,name))
   await db.exec('reset role')
   try{await db.exec('update island_account_draft.quota_guard set '+presets[name]+' where singleton')}
   finally{await db.exec('set role service_role')}
  }
 }
}
