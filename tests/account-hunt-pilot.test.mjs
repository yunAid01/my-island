import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID,randomBytes,createHmac} from 'node:crypto'
import {accountHuntPilot} from '../server/account-hunt/adapter.mjs'
import {locatedMonster,monsterCatalog} from '../server/shared-monster-catalog.mjs'
const region='lava',target=monsterCatalog(region,0).find(m=>m.hp>=10),secret=randomBytes(32).toString('hex')
const read={op:'read',region,seed:0}
const attack=(sequence,generation=0)=>({op:'attack',region,seed:0,slot:target.slot,generation,sequence})
const redeem=sequence=>({op:'redeem',sequence})
const hp=r=>r.data.monsters.find(m=>m.slot===target.slot).hp
function fixture(){
 let now=Date.now(),failed=false,pose={},lastCommit,conflicts=0
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_HUNT_PILOT:'1'}
 const actors=Array.from({length:6},(_,i)=>({accountId:randomUUID(),worldId:i===5?'healing':'dkrc',role:i===5?2:i,nonce:randomUUID(),generation:1,expires:now+900000}))
 const leases=new Map(actors.map(a=>[a.nonce,a]))
 const state={worlds:{dkrc:{revision:0,state:{farm:{unchanged:1}}},healing:{revision:0,state:{}}},assets:{},estates:{}}
 for(const a of actors){state.assets[a.accountId]={revision:0,state:{version:1,home:{miles:130,gear:[0,0,0]},tool:'sword',fish:{}}};state.estates[a.accountId+'/'+a.worldId]={revision:0,state:{version:1,home:{field:[1,2]},gifts:[]}}}
 const sign=s=>createHmac('sha256',secret).update(s).digest('hex')
 const issue=a=>{const s=Buffer.from(JSON.stringify(a)).toString('base64url');return s+'.'+sign(s)}
 const verify=(header,t)=>{try{const [s,mac]=header.split('.');if(sign(s)!==mac)return null;const a=JSON.parse(Buffer.from(s,'base64url'));return a.expires>t?a:null}catch{return null}}
 const rpc=async(name,p)=>{
  const a=leases.get(p.p_nonce)
  if(!a)throw Object.assign(Error('denied'),{kind:'denied'})
  const rows=()=>({world:state.worlds[a.worldId],assets:state.assets[a.accountId],estate:state.estates[a.accountId+'/'+a.worldId],identity:a})
  if(name==='read')return structuredClone(rows())
  // Promise interleaving gives all five callers overlapping reads; the
  // shared world lock and actor's asset revision must both match atomically.
  await Promise.resolve()
  const {world:w,assets:u,estate:e}=rows()
  if(w.revision!==p.p_world_rev||u.revision!==p.p_asset_rev){conflicts++;return {conflict:true}}
  assert.equal(p.p_estate_rev,null);assert.equal(p.p_estate,null)
  if(failed)throw Error('synthetic rollback before writes')
  lastCommit=structuredClone(p)
  state.worlds[a.worldId]={revision:w.revision+1,state:structuredClone(p.p_world)}
  state.assets[a.accountId]={revision:u.revision+1,state:structuredClone(p.p_assets)}
  return {worldRevision:w.revision+1,assetsRevision:u.revision+1,estateRevision:e.revision,replayed:false}
 }
 const position=(a,t)=>{const m=locatedMonster(region,0,target.slot,t);return {...a,mode:'field',tool:'sword',region,seed:0,at:t,x:m.x,z:m.z,...pose}}
 const pilot=accountHuntPilot({verify,rpc,position,secret,clock:()=>now,env,validateProfile:(a,e)=>a.version===1&&e.version===1&&a.home.miles>=0})
 const run=(i,c)=>pilot(issue(actors[i]),c)
 return {state,actors,leases,env,run,pilot,issue,advance:n=>now+=n,fail:v=>failed=v,pose:v=>pose=v,last:()=>lastCommit,conflicts:()=>conflicts}
}
test('five authenticated account leases share actual HP, CAS competing hits, pending awards, and each private global redemption once',async()=>{
 const f=fixture(),seq=[0,0,0,0,0],initial=structuredClone(f.state.estates)
 let left=target.hp
 while(left>0){
  const roles=seq.map((_,i)=>i).slice(0,Math.min(left,5))
  const replies=await Promise.all(roles.map(i=>f.run(i,attack(++seq[i]))))
  assert.ok(replies.every(r=>r.status===200),JSON.stringify(replies));left-=roles.length
  const views=await Promise.all(seq.map((_,i)=>f.run(i,read)))
  assert.ok(views.every(v=>hp(v)===left))
  assert.ok(views.every(v=>!JSON.stringify(v.data).includes(f.actors[4].accountId)))
  f.advance(800)
 }
 assert.ok(f.conflicts()>0)
 for(let i=0;i<5;i++)assert.equal(f.state.assets[f.actors[i].accountId].state.home.miles,130)
 const dead=await Promise.all(seq.map((_,i)=>f.run(i,read)))
 assert.ok(dead.every(r=>r.data.pending.kills===1&&r.data.pending.miles>0))
 const replies=await Promise.all(seq.map((_,i)=>f.run(i,redeem(++seq[i]))))
 assert.ok(replies.every(r=>r.status===200))
 const saved=structuredClone(f.state)
 for(let i=0;i<5;i++){
  assert.equal(replies[i].data.home.miles,130+dead[i].data.pending.miles)
  assert.deepEqual(replies[i].data.home.gear,dead[i].data.pending.gear)
  assert.equal((await f.run(i,redeem(seq[i]))).data.replayed,true)
 }
 assert.deepEqual(f.state,saved);assert.deepEqual(f.state.estates,initial)
 assert.deepEqual(f.state.worlds.dkrc.state.farm,{unchanged:1})
 assert.equal(hp(await f.run(5,read)),target.hp)
 f.advance(60000);const respawn=await f.run(0,read);assert.equal(hp(respawn),target.hp)
 assert.equal((await f.run(0,attack(seq[0]+1,0))).data.error,'generation')
})
test('no forged payload, world/lease/seat mismatch, stale movement, wrong equipment, failed CAS, or disabled environment writes',async()=>{
 const f=fixture(),before=structuredClone(f.state)
 assert.equal((await f.pilot('broken',read)).status,401)
 assert.equal((await f.run(0,{...attack(1),power:99})).status,400)
 assert.equal((await f.run(0,{...attack(1),accountId:f.actors[4].accountId})).status,400)
 assert.equal((await f.pilot(f.issue({...f.actors[0],worldId:'healing'}),read)).status,403)
 f.pose({at:0});assert.equal((await f.run(0,attack(1))).data.error,'position')
 f.pose({tool:'spear'});assert.equal((await f.run(0,attack(1))).data.error,'position')
 f.pose({accountId:f.actors[1].accountId});assert.equal((await f.run(0,attack(1))).data.error,'position')
 f.pose({});assert.equal((await f.run(0,redeem(1))).data.error,'empty')
 f.fail(true);assert.equal((await f.run(0,attack(1))).status,503);f.fail(false)
 assert.deepEqual(f.state,before)
 f.leases.delete(f.actors[0].nonce);assert.equal((await f.run(0,read)).status,403)
 f.env.VERCEL_ENV='production';assert.equal((await f.run(1,attack(1))).status,404)
 assert.deepEqual(f.state,before)
})
test('reconnect retries same action without current position or weapon and cannot award stale generation or spectators',async()=>{
 const f=fixture();assert.equal((await f.run(0,attack(1))).status,200)
 const before=structuredClone(f.state)
 f.leases.delete(f.actors[0].nonce);f.actors[0].nonce=randomUUID();f.actors[0].generation++
 f.leases.set(f.actors[0].nonce,f.actors[0]);f.pose({at:0,tool:'spear'})
 assert.equal((await f.run(0,attack(1))).data.replayed,true);assert.deepEqual(f.state,before)
 assert.equal((await f.run(0,attack(3))).data.error,'sequence')
 f.pose({});f.advance(800)
 for(let i=2;i<=target.hp;i++){assert.equal((await f.run(0,attack(i))).status,200);f.advance(800)}
 for(let i=1;i<5;i++)assert.equal((await f.run(i,read)).data.pending.kills,0)
 assert.equal((await f.run(1,redeem(1))).data.error,'empty')
})
