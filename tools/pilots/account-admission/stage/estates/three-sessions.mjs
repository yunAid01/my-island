// Local PGlite and existing account adapter. No provider flags or outbound requests.
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {accountPreview} from '../../../../../server/account-preview.js'
import {verifyAccountPreview} from '../../../../../server/account-preview-token.js'
import {accountProfileTransaction} from '../../../../../server/account-profile-store.js'

export async function threeSessionProof({db,one,manifest,files,run,commit,stop,fault,mark}){
 const keys={readiness:[],login_attempt:['p_login','p_client_hash'],session:['p_account','p_world','p_nonce'],
  lease:['p_nonce','p_operation'],read:['p_nonce']}
 const rpc=(name,args)=>{
  const order=keys[name]
  assert.ok(order)
  return one('select public.island_account_'+name+'_draft('+order.map((_,i)=>'$'+(i+1)).join(',')+')',order.map(k=>args[k]))
 }
 const role=async(name,callback)=>{
  await db.exec('set role '+name)
  try{return await callback()}finally{await db.exec('reset role')}
 }
 const config={mode:'preview',origin:'https://local.invalid',signingKey:randomBytes(32).toString('hex')}
 const adapter=accountPreview(config,rpc),players=[]
 await run('seed',true);await run('enable',true)
 assert.equal((await run('ready')).mediated_installed,true)
 mark('service login and existing-only reads')
 await role('service_role',async()=>{
  for(const [worldId,seat] of [['dkrc',0],['dkrc',1],['janghowon',2]]){
   const a=manifest.accounts[manifest.worlds[worldId][seat]]
   const result=await adapter.login({op:'account-login',worldId,loginId:a.login,password:a.password},'192.0.2.8')
   assert.equal(result.status,200)
   const h='Bearer '+result.data.token,m=verifyAccountPreview(h,config)
   assert.ok(m&&m.role===seat&&m.worldId===worldId&&result.data.gameReady===false)
   const profile=await accountProfileTransaction(m,{op:'load-existing'},rpc)
   assert.equal(profile.status,200)
   await assert.rejects(one('select public.island_account_rt_grant_draft($1,$2)',[m.nonce,m.generation]),e=>e.code==='42501')
   players.push({m,h})
  }
 })
 mark('closed RLS')
 await role('authenticated',async()=>{
  assert.equal(await one('select public.island_account_rt_allowed_draft(false)'),false)
  assert.equal(await one('select public.island_account_rt_allowed_draft(true)'),false)
  await assert.rejects(one('select public.island_account_rt_grant_draft($1,$2)',[players[0].m.nonce,1]),e=>e.code==='42501')
 })
 // A dry run may freeze an interrupted test, but can never clean active seats.
 await run('close')
 const schema='island_account_draft.'
 await fault('cleanup',['accounts','memberships','worlds'].map(t=>'update '+schema+t+' set enabled=false').join(';'),'sessions')
 mark('release')
 await role('service_role',async()=>{
  for(const p of players)assert.equal((await adapter.session({op:'account-release'},p.h)).status,200)
 })
 const done=await run('released')
 assert.deepEqual([done.sessions,done.leases,done.attempts,done.login_buckets,done.realtime_grants],[3,0,3,4,0])
 await run('close',true)
 await stop(commit(files.cleanup),'wait for expiry')
 await fault('cleanup',"update "+schema+"login_buckets set subject='unknown' where kind='client'",'traffic')
 await fault('cleanup',"update "+schema+"login_gate set attempts=4 where singleton",'traffic')
 await fault('cleanup',"update "+schema+"sessions set revoked=false",'sessions')
 // Synthetic expired artifacts only. No real JWT, subscription or message sent.
 const grant="insert into "+schema+"realtime_grants select s.account_id,s.world_id,m.seat,s.nonce,1,gen_random_uuid(),"+
  "floor(extract(epoch from clock_timestamp()))::bigint from "+schema+"sessions s join "+schema+"memberships m using(world_id,account_id)"
 await fault('cleanup',grant,'sessions')
 mark('expired synthetic rows')
 await db.exec(grant+';update '+schema+"realtime_grants set expires_epoch=1 where generation=1;"+
  "update "+schema+"login_gate set until_at=clock_timestamp()-interval '1 second' where singleton;"+
  "insert into "+schema+"movement_checkpoint select account_id,nonce,1,1,'{}'::jsonb from "+schema+"sessions;"+
  "insert into "+schema+"server_hint_ticket select account_id,nonce,1,1,gen_random_uuid(),'-infinity',true,1 from "+schema+"sessions")
 await fault('cleanup',"update "+schema+"server_hint_ticket set expires_at='infinity'",'mediated')
 const closed=await run('closed')
 assert.equal(closed.realtime_grants,3)
 await run('cleanup')
 assert.deepEqual(await run('closed'),closed)
 await run('cleanup',true)
 assert.equal(await one('select count(*)::int from '+schema+'movement_checkpoint'),0)
 assert.equal(await one('select count(*)::int from '+schema+'server_hint_ticket'),0)
 console.log('PASS two DKRC + one foreign login, existing-only reads, closed grants and RLS, release, cooldown, scoped cleanup')
}
