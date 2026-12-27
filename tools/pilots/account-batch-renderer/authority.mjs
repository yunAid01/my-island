import assert from 'node:assert/strict'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
export function batchRendererAuthority(fixture,{homeNavigation=false}={}){
 const cfg={verify:fixture.verify,rpc:fixture.checkpointRpc,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r)),
  env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',...(homeNavigation?{ISLAND_ACCOUNT_HOME_NAVIGATION_PILOT:'1'}:{})}}
 const history=new Map(),published=[],commands=[]
 const equal=(a,b)=>a?.zone===b?.region&&a.seed===b.seed&&['x','y','z','yaw'].every(k=>Math.abs(a[k]-b[k])<1e-7)
 async function move(h,c){
  const a=fixture.verify(h),r=await accountCheckpointAuthority(cfg).handle(h,c)
  commands.push({op:c.op,status:r.status,replayed:r.data?.replayed??false})
  if(r.status===200){
   const list=history.get(a.nonce)??[];list.push(r.data)
   if(list.length>16)list.shift();history.set(a.nonce,list)
  }
  return r
 }
 async function publish(a,value){
  const p=value?.packet?.body
  assert.ok(p&&history.get(a.nonce)?.some(foot=>equal(p,foot)),'Only an actual confirmed checkpoint can publish')
  published.push({x:p.x,z:p.z,wave:p.wave,serial:value.packet.serial})
  return 'accepted'
 }
 return {batchMode:true,homeNavigation,move,publish,history,published,commands}
}
