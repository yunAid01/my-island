// Local synthetic credentials and actual PGlite RPC contracts. No provider traffic.
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {makeFixture,fingerprint} from '../account-admission/stage/fixture.mjs'
import {accountPreviewConfig,accountPreviewRpc} from '../../../server/account-preview-rpc.js'
import {accountPreview} from '../../../server/account-preview.js'
import {localRealtimeFixture} from '../account-realtime-proof/sql-fixture.mjs'
import {localQuotaFixture} from '../account-quota/sql-fixture.mjs'
import {verifyAccountPreview} from '../../../server/account-preview-token.js'
import {initialAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'
import {accountProfileTransaction} from '../../../server/account-profile-store.js'
import {accountProfileHandler} from '../../../server/account-profile-http.js'
const names={readiness:[],login_attempt:['p_login','p_client_hash'],session:['p_account','p_world','p_nonce'],lease:['p_nonce','p_operation'],
 read:['p_nonce'],commit:['p_nonce','p_operation','p_asset_rev','p_assets','p_estate_rev','p_estate','p_world_rev','p_world']}
export async function passwordFixture(pgPath,{profilePilot=false,huntPilot=false,resourcePilot=false,farmPilot=false,checkpointPilot=false,housePilot=false,rosterPilot=false,peerPilot=false,farmPeerPilot=false,realtimePilot=false,quotaPilot=false,serverHintPilot=false,dbPath}={}){
 if(process.env.VERCEL_ENV==='production')throw Error('Local synthetic proof only')
 const {PGlite}=await import(pathToFileURL(resolve(pgPath)).href),db=await PGlite.create(dbPath)
 const one=async(sql,p)=>Object.values((await db.query(sql,p)).rows[0])[0]
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
   create schema auth;create schema realtime;create schema storage;create schema island_private;
   create table auth.users(id uuid);create table storage.buckets(id uuid);
   create table island_private.save_keys(id uuid);create table island_private.profiles(id uuid);
   create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
   create function realtime.topic() returns text language sql stable as $$select ''::text$$;
   create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;`)
  for(const n of ['schema','lease','progress','auth-rate','realtime'])await db.exec(await readFile(new URL('../account-admission/postgres/'+n+'.sql',import.meta.url),'utf8'))
  const local=await one("select encode(sha256(convert_to(system_identifier::text,'UTF8')),'hex') from pg_control_system()")
  const f=makeFixture(),localOnly=s=>s.replaceAll(fingerprint,local)
  await db.exec(localOnly(f.seed))
  // Deliberately no assets for the original owner in this test: private
  // entry must not silently bootstrap that legacy person's wallet.
  if(!peerPilot)await db.query('delete from island_account_draft.personal_progress where account_id=$1',[f.manifest.accounts[0].id])
  if(profilePilot)for(const i of [1,4])await db.query("update island_account_draft.personal_progress set state=jsonb_set(state,'{wardrobe}',$2::jsonb) where account_id=$1",[f.manifest.accounts[i].id,JSON.stringify({owned:[0,1],wearing:0})])
  if(huntPilot)for(const i of [1,4,7])await db.query("update island_account_draft.personal_progress set state=jsonb_set(state,'{tool}',to_jsonb('sword'::text)) where account_id=$1",[f.manifest.accounts[i].id])
  if(resourcePilot)for(const i of [1,4,7]){
   const id=f.manifest.accounts[i].id
   await db.query("update island_account_draft.personal_progress set state=jsonb_set(jsonb_set(state,'{tool}',to_jsonb('axe'::text)),'{home,axe}','true'::jsonb) where account_id=$1",[id])
   const slot=i===1?1:0,p=initialAccountProfile(slot)
   p.home.plots[0]={crop:0,watered:1,dug:true}
   const {estate}=splitAccountProfile(p,slot)
   await db.query("insert into island_account_draft.estates values($1,$2,1,$3::jsonb)",[i===7?'healing':'dkrc',id,JSON.stringify(estate)])
  }
  if(farmPilot)for(const i of [1,4,7]){
   const id=f.manifest.accounts[i].id,slot=i===1?1:0,p=initialAccountProfile(slot)
   p.tool=i===4?'can':'shovel';p.home.can=i===4;p.home.seeds=[i===1?2:0,0,0,0]
   p.home.plots[4]={crop:1,watered:1,dug:true}
   const {assets,estate}=splitAccountProfile(p,slot)
   await db.query("update island_account_draft.personal_progress set state=$2::jsonb where account_id=$1",[id,JSON.stringify(assets)])
   await db.query("insert into island_account_draft.estates values($1,$2,1,$3::jsonb)",[i===7?'healing':'dkrc',id,JSON.stringify(estate)])
  }
  if(peerPilot&&!checkpointPilot)throw Error('Peer snapshot requires local checkpoint proof')
  if(checkpointPilot){
   await db.exec(await readFile(new URL('../account-movement-checkpoint/checkpoint.sql',import.meta.url),'utf8'))
   for(const role of ['anon','authenticated','service_role']){
    assert.equal(await one("select has_table_privilege($1,'island_account_draft.movement_checkpoint','select')",[role]),false)
    for(const n of ['movement_read','movement_write','movement_action'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname=$2",[role,'island_account_'+n+'_draft']),role==='service_role')
   }
  }
  if(housePilot){
   await db.exec(await readFile(new URL('../account-house/projection.sql',import.meta.url),'utf8'))
   for(const role of ['anon','authenticated','service_role'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname='island_account_house_draft'",[role]),role==='service_role')
  }
  if(rosterPilot){
   await db.exec(await readFile(new URL('../account-roster/projection.sql',import.meta.url),'utf8'))
   for(const role of ['anon','authenticated','service_role'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname='island_account_roster_draft'",[role]),role==='service_role')
  }
  if(peerPilot){
   await db.exec(await readFile(new URL('../account-peer-snapshot/projection.sql',import.meta.url),'utf8'))
   for(const role of ['anon','authenticated','service_role'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname='island_account_peers_draft'",[role]),role==='service_role')
  }
  if(farmPeerPilot){
   if(!peerPilot||!farmPilot)throw Error('Farm peer proof requires farm and peer fixture')
   await db.exec(await readFile(new URL('../account-farm-peer-events/projection.sql',import.meta.url),'utf8'))
   for(const role of ['anon','authenticated','service_role'])assert.equal(await one("select has_function_privilege($1,oid,'execute') from pg_proc where proname='island_account_peers_farm_draft'",[role]),role==='service_role')
  }
  await db.exec(localOnly(f.enable));const rt=realtimePilot?await localRealtimeFixture(db):null,quota=quotaPilot?await localQuotaFixture(db,{serverHintPilot}):null;await db.exec('set role service_role')
  const config=accountPreviewConfig({VERCEL_ENV:'preview',VERCEL:'1',ISLAND_ACCOUNT_PREVIEW:'1',ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY:'1',
   ISLAND_ACCOUNT_PREVIEW_URL:realtimePilot?'https://mlmbhuvndgqysjeqlehm.supabase.co':'https://abcdefghijklmnopqrst.supabase.co',ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY:randomBytes(32).toString('hex'),
   ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY:'sb_secret_'+randomBytes(32).toString('hex')})
  const rpc=accountPreviewRpc(config,async(url,init)=>{
   assert.equal(new URL(url).origin,config.origin)
   const name=new URL(url).pathname.split('/').at(-1).replace(/^island_account_|_draft$/g,''),a=JSON.parse(init.body),keys=names[name]
   assert.ok(keys)
   try{return new Response(JSON.stringify(await one('select public.island_account_'+name+'_draft('+keys.map((_,i)=>'$'+(i+1)).join(',')+')',keys.map(k=>a[k]))),{status:200})}
   catch(e){return new Response(JSON.stringify({code:e.code}),{status:403})}
  })
  const adapter=accountPreview(config,rpc)
  const checkpointNames={movement_read:['p_nonce'],movement_write:['p_nonce','p_expected','p_state','p_operation','p_asset_rev','p_assets'],
   movement_action:['p_nonce','p_expected','p_operation','p_asset_rev','p_assets','p_world_rev','p_world']}
  const stats={calls:0,bytes:0,writes:0,readBytes:0,receipts:0}
  const checkpointRpc=async(name,args)=>{
   if(!checkpointPilot||!Object.hasOwn(checkpointNames,name))return rpc(name,args)
   const keys=checkpointNames[name];assert.deepEqual(Object.keys(args).sort(),[...keys].sort())
   stats.calls++;stats.bytes+=Buffer.byteLength(JSON.stringify(args))
   try{
    const r=await one('select public.island_account_'+name+'_draft('+keys.map((_,i)=>'$'+(i+1)).join(',')+')',keys.map(k=>args[k]))
    stats.readBytes+=Buffer.byteLength(JSON.stringify(r))
    if(name==='movement_write'&&r.revision){stats.writes++;if(args.p_operation)stats.receipts++}
    return r
   }catch(e){throw Object.assign(Error('Local checkpoint RPC unavailable'),{kind:e.code==='42501'?'denied':'unavailable'})}
  }

  const houseRpc=async(name,args)=>{
   if(!housePilot||name!=='house')throw Error('Local house RPC unavailable')
   const keys=['p_nonce','p_peer','p_peer_generation','p_read','p_after']
   assert.deepEqual(Object.keys(args).sort(),[...keys].sort())
   try{return await one('select public.island_account_house_draft($1,$2::smallint,$3,$4,$5)',keys.map(k=>args[k]))}
   catch(e){throw Object.assign(Error('Local house RPC unavailable'),{kind:e.code==='42501'?'denied':'unavailable'})}
  }
  const rosterRpc=async(name,args)=>{
   if(!rosterPilot||name!=='roster')throw Error('Local roster RPC unavailable')
   assert.deepEqual(Object.keys(args),['p_nonce'])
   try{return await one('select public.island_account_roster_draft($1)',[args.p_nonce])}
   catch(e){throw Object.assign(Error('Local roster RPC unavailable'),{kind:e.code==='42501'?'denied':'unavailable'})}
  }
  const peerRpc=async(name,args)=>{
   if(!peerPilot||name!=='peers'&&!(farmPeerPilot&&name==='peers_farm'))throw Error('Local peer RPC unavailable')
   assert.deepEqual(Object.keys(args),['p_nonce'])
   try{return await one(name==='peers_farm'?'select public.island_account_peers_farm_draft($1)':'select public.island_account_peers_draft($1)',[args.p_nonce])}
   catch(e){throw Object.assign(Error('Local peer RPC unavailable'),{kind:e.code==='42501'?'denied':'unavailable'})}
  }
  const expirePeer=async(index,kind)=>{
   if(!peerPilot||!['lease','leaseSoon','checkpoint'].includes(kind))throw Error('Local-only synthetic expiry')
   const id=f.manifest.accounts[index].id
   await db.exec('reset role')
   try{
    if(kind==='lease')await db.query("update island_account_draft.leases set until_at=clock_timestamp()-interval '1 second' where account_id=$1",[id])
    else if(kind==='leaseSoon')await db.query("update island_account_draft.leases set until_at=clock_timestamp()+interval '1.2 seconds' where account_id=$1",[id])
    else await db.query("update island_account_draft.movement_checkpoint set state=jsonb_set(state,'{at}','1'::jsonb) where account_id=$1",[id])
   }finally{await db.exec('set role service_role')}
  }
  return {...quota,...rt?.bind(config,rpc),houseRpc,rosterRpc,peerRpc,expirePeer,credentials:f.manifest.accounts.map(({login,password})=>({login,password})),adapter,rpc,checkpointRpc,stats,
   verify:(h,t=Date.now())=>verifyAccountPreview(h,config,t),load:m=>accountProfileTransaction(m,{op:'load'},rpc),
   profileHandler:accountProfileHandler({config:()=>config,verify:verifyAccountPreview,rpc:()=>rpc,env:()=>({VERCEL_ENV:'preview'})}),
   async counts(){await db.exec('reset role');const leases=await one('select count(*)::int from island_account_draft.leases')
    const assets=await one('select count(*)::int from island_account_draft.personal_progress')
    const estates=await one('select count(*)::int from island_account_draft.estates')
    await db.exec('set role service_role');return {leases,assets,estates}},
   async close(){try{await db.exec('reset role');if(huntPilot||resourcePilot||farmPilot||checkpointPilot){
    // This disposable in-memory database intentionally contains mutated world
    // state; never weaken the guarded hosted fixture cleanup for this test.
    assert.equal(await one('select count(*)::int from island_account_draft.leases'),0)
   }else{await db.exec(localOnly(f.cleanup));assert.equal(await one('select count(*)::int from island_account_draft.accounts'),0)}
   }finally{await db.close()}}}
 }catch(e){await db.close();throw e}
}
