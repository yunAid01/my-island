import assert from 'node:assert/strict'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountResourcePilot} from '../../../server/account-resource/adapter.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
export function resourceRendererAuthority(fixture){
 let now=Date.now()
 const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
 const cfg={verify:fixture.verify,rpc:fixture.checkpointRpc,clock,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
  env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_RESOURCE_PILOT:'1'}}
 const history=new Map(),actions=new Map(),published=[],commands=[]
 const equal=(a,b)=>a?.zone===b?.region&&a.seed===b.seed&&['x','y','z','yaw'].every(k=>Math.abs(a[k]-b[k])<1e-7)
 async function move(h,c){
  const a=fixture.verify(h,clock()),r=await accountCheckpointAuthority(cfg).handle(h,c)
  if(r.status===200){
   const list=history.get(a.nonce)??[];list.push(r.data)
   if(list.length>16)list.shift();history.set(a.nonce,list)
  }
  return r
 }
 async function resource(h,c){
  const a=fixture.verify(h,clock()),r=await accountResourcePilot({...cfg,position:(m,t)=>accountCheckpointAuthority(cfg).position(m,t)})(h,c)
  if(c.op!=='read'){commands.push({role:a?.role,op:c.op,status:r.status,replayed:r.data?.replayed??false})
   if(r.status===200)actions.set(a.nonce,'chop')}
  return r
 }
 async function publish(a,value){
  const p=value?.packet?.body
  assert.ok(p&&history.get(a.nonce)?.some(foot=>equal(p,foot)),'Only actual confirmed checkpoint publishes')
  assert.ok(!p.action||actions.get(a.nonce)===p.action,'Only accepted resource action publishes')
  published.push({role:a.role,x:p.x,z:p.z,action:p.action,wave:p.wave})
  return 'accepted'
 }
 return {batchMode:true,resourceMode:true,move,resource,publish,history,published,commands,tick}
}
