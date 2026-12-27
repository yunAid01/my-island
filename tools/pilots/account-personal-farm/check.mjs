import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {accounts,worlds} from '../account-admission/catalog.mjs'
import {issueAccountPreview,verifyAccountPreview} from '../../../server/account-preview-token.js'
import {initialAccountProfile,splitAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {accountPersonalFarmPilot} from '../../../server/account-personal-farm/adapter.mjs'
if(process.env.VERCEL_ENV==='production')throw Error('Local only')
const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href),db=await PGlite.create()
const q=(sql,p=[])=>db.query(sql,p),one=async(sql,p)=>Object.values((await q(sql,p)).rows[0])[0]
const config={mode:'preview',origin:'https://synthetic-farm.invalid',signingKey:randomBytes(32).toString('hex')}
const ids=Object.fromEntries(Object.keys(accounts).map(k=>[k,randomUUID()]))
const lease=async(world,name)=>{
 const nonce=randomUUID(),session=await one('select public.island_account_session_draft($1,$2,$3)',[ids[name],world,nonce])
 const l=await one("select public.island_account_lease_draft($1,'claim')",[nonce]);assert.equal(l.ok,true)
 const actor={accountId:ids[name],worldId:world,role:session.seat,nonce,generation:l.generation,expires:Math.min(Date.parse(session.expires),Date.now()+899000)}
 const token=issueAccountPreview(config,actor);assert.ok(token)
 return {actor,header:'Bearer '+token}
}
let calls=0
const verify=(h,t)=>verifyAccountPreview(h,config,t)
const rpc=async(name,args)=>{
 assert.equal(name,'personal_farm');assert.deepEqual(Object.keys(args),['p_nonce']);calls++
 try{return await one('select public.island_account_personal_farm_draft($1)',[args.p_nonce])}
 catch(e){throw Object.assign(Error('Projection denied'),{kind:e.code==='42501'?'denied':'unavailable'})}
}
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_PERSONAL_FARM_PILOT:'1'}
const view=accountPersonalFarmPilot({verify,rpc,env})
const read=who=>view(who.header,{op:'read'})
const crop=(i,x)=>({region:'home',seed:0,x,z:3,crop:i,watered:44,dug:true})
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const n of ['schema','lease','progress'])await db.exec(await readFile(new URL('../account-admission/postgres/'+n+'.sql',import.meta.url),'utf8'))
 await db.exec(await readFile(new URL('./projection.sql',import.meta.url),'utf8'))
 for(const [name,id] of Object.entries(ids))await q('insert into island_account_draft.accounts(account_id,member_key,login_id,salt,password_hash,enabled) values($1,$2,$3,$4,$5,true)',[id,name,'fixture_'+name,randomBytes(16),randomBytes(64)])
 for(const [w,row] of Object.entries(worlds))for(const [seat,name] of row.members.entries())
  await q('insert into island_account_draft.memberships(world_id,account_id,member_key,capacity,seat,enabled) values($1,$2,$3,$4,$5,true)',[w,ids[name],name,row.members.length,seat])
 await db.exec('update island_account_draft.worlds set enabled=true')
 const planted=async(world,name,seat,c,x)=>{
  const slot=accountWireSlot(seat),p=initialAccountProfile(slot)
  p.home.plots[0]={crop:c,watered:44,dug:true};p.home.freePlots=[crop(c,x)]
  const {estate}=splitAccountProfile(p,slot)
  // Deliberately add private and malformed extra members to raw fixture;
  // allowlisted SQL must never expose these, even over a direct service RPC.
  estate.home.secret='PRIVATE FIXTURE';estate.home.freePlots[0].secret='PRIVATE FIXTURE'
  await q('insert into island_account_draft.estates values($1,$2,1,$3::jsonb)',[world,ids[name],JSON.stringify(estate)])
 }
 await planted('dkrc','jiwon',0,0,0);await planted('dkrc','seoyeon',4,2,9)
 await planted('healing','kyungmin',2,1,12);await planted('boksul','jiwon',0,3,15)
 await db.exec('set role service_role')
 const a=await lease('dkrc','jiwon'),b=await lease('dkrc','seoyeon'),foreign=await lease('healing','kyungmin')
 const x=await read(a),y=await read(b),z=await read(foreign)
 for(const r of [x,y,z])assert.equal(r.status,200)
 assert.deepEqual(x.data,y.data);assert.deepEqual(x.data.fields.map(f=>f.seat),[0,1,2,3,4])
 assert.equal(x.data.fields[4].fixed[0].crop,2);assert.deepEqual(x.data.fields[4].plots,[crop(2,9)])
 assert.deepEqual(x.data.fields[0].plots,[crop(0,0)]);assert.deepEqual(x.data.fields[2].plots,[])
 assert.deepEqual(z.data.fields.map(f=>f.seat),[0,1,2,3]);assert.deepEqual(z.data.fields[2].plots,[crop(1,12)])
 const raw=await rpc('personal_farm',{p_nonce:a.actor.nonce})
 assert.ok(!JSON.stringify(raw).includes('PRIVATE FIXTURE'))
 assert.ok(!JSON.stringify(x.data).includes(a.actor.accountId))
 assert.ok(!JSON.stringify(x.data).includes(b.actor.accountId))
 assert.equal((await view(a.header,{op:'read',worldId:'boksul'})).status,400)
 assert.equal((await view(a.header,{op:'harvest'})).status,400)
 // A real nonce-bound private estate CAS changes seat4 only. The viewer's
 // read-only projection observes the new crop; no asset or world write.
 const privateRow=await one('select public.island_account_read_draft($1)',[b.actor.nonce])
 const next=structuredClone(privateRow.estate.state)
 next.home.plots[0]={crop:1,watered:45,dug:true}
 next.home.freePlots[0].crop=1
 const saved=await one('select public.island_account_commit_draft($1,$2,null,null,$3,$4,null,null)',[b.actor.nonce,randomUUID(),privateRow.estate.revision,next])
 assert.equal(saved.estateRevision,privateRow.estate.revision+1)
 const changed=await read(a);assert.equal(changed.data.fields[4].fixed[0].crop,1)
 assert.equal(changed.data.fields[4].plots[0].crop,1)
 assert.deepEqual(changed.data.fields[0],x.data.fields[0])
 assert.deepEqual((await read(foreign)).data,z.data)
 const afterRead=await one('select public.island_account_read_draft($1)',[b.actor.nonce])
 assert.equal(afterRead.estate.revision,saved.estateRevision)
 assert.deepEqual(afterRead.assets,privateRow.assets);assert.deepEqual(afterRead.world,privateRow.world)
 const malformed=structuredClone(next);malformed.home.freePlots[0].crop={secret:'PRIVATE FIXTURE'}
 const bad=await one('select public.island_account_commit_draft($1,$2,null,null,$3,$4,null,null)',[b.actor.nonce,randomUUID(),saved.estateRevision,malformed])
 assert.equal((await read(a)).status,503)
 await one('select public.island_account_commit_draft($1,$2,null,null,$3,$4,null,null)',[b.actor.nonce,randomUUID(),bad.estateRevision,next])
 assert.deepEqual((await read(a)).data,changed.data)
 const forged=issueAccountPreview(config,{...a.actor,worldId:'boksul',role:0})
 assert.equal((await view('Bearer '+forged,{op:'read'})).status,403)
 const prior=calls;assert.equal((await view('Bearer fake',{op:'read'})).status,401);assert.equal(calls,prior)
 const disable=accountPersonalFarmPilot({verify,rpc,env:{VERCEL_ENV:'production'}});assert.equal((await disable(a.header,{op:'read'})).status,404)
 await one("select public.island_account_lease_draft($1,'release')",[a.actor.nonce])
 assert.equal((await read(a)).status,401)
 const pair=await lease('boksul','jiwon'),p=await read(pair)
 assert.equal(p.status,200);assert.deepEqual(p.data.fields.map(f=>f.seat),[0,1]);assert.deepEqual(p.data.fields[0].plots,[crop(3,15)])
 assert.deepEqual(p.data.fields[1].plots,[])
 for(const role of ['anon','authenticated']){
  await db.exec('reset role');await db.exec('set role '+role)
  await assert.rejects(one('select public.island_account_personal_farm_draft($1)',[b.actor.nonce]),/permission denied/)
 }
 await db.exec('reset role')
 const after=await one('select count(*)::int from island_account_draft.estates');assert.equal(after,4)
 console.log('PASS crop-only projection: canonical 2/4/5 seats, private extras stripped in SQL, same-world private CAS change visible, malformed projection and foreign/forged/released/role denial; no projection writes')
}finally{await db.close()}
