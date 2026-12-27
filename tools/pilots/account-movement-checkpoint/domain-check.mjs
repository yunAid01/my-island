import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountHuntPilot} from '../../../server/account-hunt/adapter.mjs'
import {accountResourcePilot} from '../../../server/account-resource/adapter.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
import {monsterCatalog} from '../../../server/shared-monster-catalog.mjs'
import frozen from '../../../server/resource-catalog-v1.json' with {type:'json'}
import {reachField} from '../account-movement/walk-five.mjs'
const validateProfile=(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))
for(const domain of ['hunt','resource']){
 const fixture=await passwordFixture(process.argv[2],{checkpointPilot:true,[domain+'Pilot']:true})
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',
  ['ISLAND_ACCOUNT_'+domain.toUpperCase()+'_PILOT']:'1'}
 let now=Date.now(),ticket,commits=0
 const clock=()=>Math.max(now,Date.now()),tick=n=>{now=clock()+n}
 const cfg={verify:fixture.verify,rpc:fixture.checkpointRpc,clock,validateProfile,env}
 const authority=()=>accountCheckpointAuthority(cfg)
 const move=(h,c)=>authority().handle(h,c)
 try{
  const {login,password}=fixture.credentials[1]
  const entry=await fixture.adapter.login({op:'account-login',worldId:'dkrc',loginId:login,password},'127.0.0.1')
  assert.equal(entry.status,200);ticket=entry.data
  const h='Bearer '+ticket.token,a=fixture.verify(h,clock())
  assert.equal((await fixture.load(a)).status,200)
  assert.equal((await move(h,{op:'start'})).status,200)
  const inputs={...cfg,position:(actor,t)=>authority().position(actor,t),secret:randomBytes(32).toString('hex'),
   rpc:async(name,args)=>{
    if(name==='commit')throw Error('Spatial commit bypassed movement fence')
    if(name==='movement_action')commits++
    return fixture.checkpointRpc(name,args)
   }}
  const isHunt=domain==='hunt'
  const run=isHunt?accountHuntPilot(inputs):accountResourcePilot(inputs)
  const target=isHunt?monsterCatalog('lava',0).find(m=>m.hp>=10):frozen.sites.find(s=>s.id==='lava:0:tree:0')
  const cmd=isHunt?{op:'attack',region:'lava',seed:0,slot:target.slot,generation:0,sequence:1}:{op:'take',id:target.id,generation:0}
  assert.equal((await run(h,cmd)).status,409)
  await reachField({actors:[a],move,header:()=>h,tick,target:isHunt?target:{...target,x:target.x+1.8},stepMs:1000})
  const result=await run(h,cmd)
  assert.equal(result.status,200,JSON.stringify(result))
  assert.equal(commits,1)
  const replay=await run(h,cmd)
  assert.equal(replay.data.replayed,true);assert.equal(commits,1)
  console.log('PASS',domain,'fresh-instance bounded path, atomic checkpoint action, exact replay')
 }finally{
  if(ticket)await fixture.adapter.session({op:'account-release'},'Bearer '+ticket.token).catch(()=>{})
  await fixture.close()
 }
}
