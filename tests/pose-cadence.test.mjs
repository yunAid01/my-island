import test from 'node:test'
import assert from 'node:assert/strict'
import {budgetedPose,poseFingerprint,poseActionKey,poseInterval,motionInterest,poseStartsAction,legacyPose} from '../src/world/pose-budget.ts'
import {connect} from '../src/render/online/live.ts'
const pose=(role=0)=>({role,zone:'home',seed:0,x:role,y:0,z:1,yaw:0,wave:false,action:'',age:0})
function oldDecision(p,rev,last,lastAction,elapsed,starting,secondary,pilot,peers){
 const value=poseFingerprint(p,rev),action=poseActionKey(p)
 const interest=motionInterest(p,peers,secondary,pilot)
 if(last&&!starting&&elapsed<(action!==lastAction?90:poseInterval(last===value,interest.peers,secondary,pilot,interest.together)))return
 return {value,action}
}
test('early cadence decision matches the interest-aware full-serialization reference',()=>{
 for(const secondary of [false,true])for(const pilot of [false,true])for(const peers of [[],[pose(1)],[{...pose(1),zone:'ice'}]]){
  for(const p of [pose(),{...pose(),x:.1},{...pose(),action:'hammer',hammerTarget:1}]){
   for(const revision of [0,1])for(const starting of [false,true])for(const elapsed of [0,89,90,499,500,999,1000,2999,3000,4499,4500]){
    for(const last of ['',poseFingerprint(pose(),0)]){
     const args=[p,revision,last,poseActionKey(pose()),elapsed,starting,secondary,pilot]
     assert.deepEqual(budgetedPose(...args,()=>peers),oldDecision(...args,peers))
    }
   }
  }
 }
})
test('far-away worlds skip full-pose work before deadline',()=>{
 let reads=0
 const p={...pose(),get avatar(){reads++;return undefined}},last=poseFingerprint(p,0),action=poseActionKey(p)
 reads=0
 for(let age=60;age<3000;age+=60)assert.equal(budgetedPose(p,0,last,action,age,false,false,true,()=>[{...pose(1),zone:'ice'}]),undefined)
 assert.equal(reads,0)
 assert.ok(budgetedPose({...p,x:1},0,last,action,3000,false,false,true,()=>[{...pose(1),zone:'ice'}]))
})
test('short public actions start without persistent state claims',()=>{
 for(const action of ['sword','spear','dig','plant','water','harvest','chop','build','hammer']){
  const p={...pose(),action,age:0}
  assert.equal(poseStartsAction(p,pose(),false),true)
  assert.equal(poseStartsAction({...p,age:.3},p,false),false)
  assert.equal(poseStartsAction(p,{...p,age:.7},false),true)
 }
 const p={...pose(),action:'dig',plot:0,garden:0,age:.3}
 assert.equal(poseStartsAction({...p,age:.4,garden:1},p,true),true)
 assert.equal(poseStartsAction({...p,age:.4,garden:1},p,false),false)
})
test('legacy schedule retains all thresholds',()=>{
 for(const pilot of [false,true])for(const peers of [false,true])for(const starting of [false,true])for(const elapsed of [0,119,120,499,500,1799,1800]){
  const p=pose(),value=JSON.stringify(p)+':0'
  for(const last of ['',value,'moved'])assert.equal(!!legacyPose(p,0,last,elapsed,starting,pilot,()=>peers),!(last&&elapsed<(last===value||!peers?1800:pilot?500:120)&&(!starting||pilot)))
 }
})
test('actual guest socket receives sword and public farming motion before its next tick',t=>{
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const original=globalThis.WebSocket,sockets=[]
 globalThis.WebSocket=class{
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){const m=JSON.parse(raw);if(m.event==='phx_join'){this.topic=m.topic;return}
   if(m.event==='broadcast')for(const s of sockets)if(s!==this&&s.topic===this.topic&&s.readyState===1)s.onmessage({data:raw})}
  close(){this.readyState=3;this.onclose?.()}
 }
 const owner=connect(0,'synthetic',()=>0,undefined,undefined,undefined,true),guest=connect(3,'synthetic',()=>0,undefined,undefined,undefined,true)
 t.after(()=>{owner.stop();guest.stop();globalThis.WebSocket=original})
 for(const socket of sockets){socket.onopen();socket.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})}
 const p={...pose(),zone:'ice',tool:'sword'};owner.update(p);t.mock.timers.tick(60)
 assert.equal(guest.get(0).action,'');owner.update({...p,action:'sword'});assert.equal(guest.get(0).action,'sword')
 guest.update({...pose(3),tool:'axe',action:'dig',age:0,plot:0,garden:1})
 assert.equal(owner.get(3).action,'dig');assert.equal(owner.get(3).plot,undefined);assert.equal(owner.get(3).garden,undefined)
})

test('legacy far walkers and private-pair lobby reduce cadence without affecting close, fast or pilot movement',()=>{
 const base=pose(),last=poseFingerprint(base,0),key=poseActionKey(base),moved={...base,x:2}
 const go=(p,peer,ms,secondary=false,pilot=false,start=false)=>budgetedPose(p,0,last,key,ms,start,secondary,pilot,()=>[peer])
 assert.ok(go(moved,pose(1),500));assert.equal(go(moved,{...pose(1),x:100},500),undefined)
 assert.ok(go(moved,{...pose(1),x:100},3000))
 assert.equal(go(moved,pose(1),1000,true),undefined);assert.ok(go(moved,pose(1),4500,true))
 assert.ok(go(moved,pose(2),1000,true));assert.ok(go(moved,{...pose(1),x:100},500,false,true))
 assert.ok(go({...moved,vehicle:'bike'},{...pose(1),x:100},500))
 assert.ok(go({...moved,action:'dig'},{...pose(1),x:100},0,false,false,true))
 assert.ok(go({...moved,zone:'room',room:'a'},{...pose(1),zone:'room',room:'a',x:100},500))
})
