import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountFarmPilot} from '../../../server/account-farm/adapter.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {pass} from '../../../server/account-movement/ground.mjs'
import {bufferedRoute} from '../../../src/world/land/footpath.ts'
import {plotCenters} from '../../../src/world/farming/fields.ts'
const fixture=await passwordFixture(process.argv[2],{checkpointPilot:true,farmPilot:true})
let now=Date.now(),ticket
const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
const cfg={verify:fixture.verify,rpc:fixture.checkpointRpc,clock,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
 env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_FARM_PILOT:'1'}}
const authority=()=>accountCheckpointAuthority(cfg)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
try{
 const c=fixture.credentials[1],result=await fixture.adapter.login({op:'account-login',worldId:'dkrc',loginId:c.login,password:c.password},'127.0.0.1')
 assert.equal(result.status,200);ticket=result.data
 const h='Bearer '+ticket.token
 const move=(sequence,dx,dz)=>authority().handle(h,{op:'move',sequence,dx,dz})
 const read=()=>authority().handle(h,{op:'read'}),initial=await authority().handle(h,{op:'start'})
 assert.equal(initial.status,200)
 let inject=false,fenced=0
 // Real domain adapter passes its own checkpoint revision into SQL.
 const farm=accountFarmPilot({...cfg,position:(a,now)=>authority().position(a,now),
 rpc:async(name,args)=>{
  if(name==='commit')throw Error('Spatial commit bypassed checkpoint fence')
  if(name!=='movement_action')return fixture.rpc(name,args)
  assert.ok(Number.isSafeInteger(args.p_expected))
  if(inject){
   inject=false;tick(1000)
   const {data:p}=await read();assert.equal((await move(p.nextSequence,0,1)).status,200)
  }
  const saved=await fixture.checkpointRpc(name,args)
  if(saved.conflict)fenced++
  return saved
 }})
 const dig={op:'dig',index:0,revision:0}
 assert.equal((await farm(h,dig)).status,409)
 const [x,z]=plotCenters[0],goal={x,z:z+1.34}
 async function guide(){
  let p=(await read()).data,route=bufferedRoute(p,goal,(x,z)=>pass('home',x,z))
  assert.ok(route.length)
  for(let i=0;i<100;i++){
   while(route.length&&dist(p,route[0])<.07)route.shift()
   if(!route.length)return
   const q=route[0],d=Math.max(5.6,dist(p,q));tick(1000)
   const r=await move(p.nextSequence,(q.x-p.x)/d,(q.z-p.z)/d)
   assert.equal(r.status,200);p=r.data
  }
  throw Error('Unable to approach farm')
 }
 await guide();inject=true
 // First candidate is physically valid, but another instance moves the
 // actor away before commit. Atomic fence rejects; retry fails proximity.
 assert.equal((await farm(h,dig)).status,409);assert.equal(fenced,1)
 assert.equal((await farm(h,{op:'read'})).data.revision,0)
 await guide()
 assert.equal((await farm(h,dig)).status,200)
 assert.equal((await farm(h,{op:'read'})).data.revision,1)
 console.log('PASS actual farm domain cannot dig from plaza or stale checkpoint after concurrent move; valid approach and revision commit')
}finally{
 if(ticket)await fixture.adapter.session({op:'account-release'},'Bearer '+ticket.token).catch(()=>{})
 await fixture.close()
}
