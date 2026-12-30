import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile,walkSaveMs} from '../src/render/online/profile.ts'
import {resumeCapture} from '../src/app/session/resume-capture.ts'
import {nearestSafe} from '../src/world/land/safe-spot.ts'
import {seesPeer,poseInterval,apartInterval} from '../src/world/pose-budget.ts'

function rig(){
 const cache=new Map(),row={revision:0,state:null},stat={saves:0,online:true,during:undefined}
 const open=()=>openProfile(0,async body=>{
  if(!stat.online)throw Error('offline')
  if(body.op==='load')return structuredClone(row)
  if(body.revision!==row.revision)return {conflict:true}
  stat.saves++;stat.during?.();row.state=structuredClone(body.state)
  return {revision:++row.revision}
 },{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)},()=>{})
 return {open,cache,row,stat}
}
const actor=()=>({position:{x:-.86,y:0,z:1.6},rotation:{y:0}})
const capture=(profile,player,extra={})=>resumeCapture({profile,player:()=>player,zone:()=>'home',seed:()=>0,blocked:()=>false,riding:()=>false,safe:()=>true,...extra})

test('five minutes of walking keep every step on the device and cut server saves by over nine tenths',async t=>{
 t.mock.timers.enable({apis:['Date'],now:1e6})
 const r=rig(),p=await r.open(),player=actor(),spot=capture(p,player)
 let old=0
 for(let ms=0;ms<300000;ms+=600){
  t.mock.timers.tick(600)
  if(ms%1200===0){player.position.x=-.86+.4*Math.sin(ms/9000);spot();assert.equal(JSON.parse(r.cache.get('kkuik.profile.v1.0')).state.spot.x,p.state.spot.x)}
  if(ms%1800===0){old++;if(p.due())await p.flush()}
 }
 assert.ok(r.stat.saves>=8&&r.stat.saves<=old*.1,r.stat.saves+' of '+old)
})
test('anything of value is still saved at the next beat and carries the position along',async()=>{
 const r=rig(),p=await r.open(),player=actor(),spot=capture(p,player)
 player.position.x=.4;spot();assert.ok(p.pending());assert.ok(!p.due())
 p.state.home.miles+=30;p.change();assert.ok(p.due())
 player.position.x=.5;spot();assert.ok(p.due(),'a step must not postpone a purchase')
 await p.flush()
 assert.equal(r.row.state.spot.x,.5);assert.equal(r.row.state.home.miles,p.state.home.miles);assert.ok(!p.pending())
})
test('a purchase that fails to upload while walking stays urgent',async()=>{
 const r=rig(),p=await r.open(),player=actor(),spot=capture(p,player)
 await p.flush();p.state.home.miles+=5;p.change();r.stat.online=false;await p.flush();assert.ok(p.due())
 player.position.x=.3;spot();assert.ok(p.due());r.stat.online=true;await p.flush();assert.equal(r.row.state.home.miles,p.state.home.miles)
})
test('steps taken during a save wait, a purchase during a save does not',async()=>{
 const r=rig(),p=await r.open(),player=actor(),spot=capture(p,player)
 p.change();r.stat.during=()=>{r.stat.during=undefined;player.position.x=.2;spot()}
 await p.flush();assert.equal(r.stat.saves,1);assert.ok(p.pending());assert.ok(!p.due())
 r.stat.during=()=>{r.stat.during=undefined;p.state.home.miles+=9;p.change()}
 await p.flush();assert.equal(r.stat.saves,3);assert.equal(r.row.state.home.miles,p.state.home.miles);assert.ok(!p.pending())
})
test('a shared action first settles steps taken while it was saving',async()=>{
 const r=rig(),p=await r.open(),player=actor(),spot=capture(p,player)
 p.change();r.stat.during=()=>{r.stat.during=undefined;player.position.x=.2;spot()}
 const reply=await p.externalFarm(async revision=>({changed:false,profileRevision:revision}))
 assert.equal(reply.profileRevision,r.row.revision);assert.equal(r.row.state.spot.x,.2)
})
test('another island is saved at once and the device copy survives a crash',async()=>{
 const r=rig(),p=await r.open(),player=actor()
 await p.flush();player.position.x=.7;capture(p,player)()
 const back=await r.open();assert.equal(back.state.spot.x,.7)
 const {landing}=await import('../src/world/travel/journey.ts'),dock=landing('ice',0)[0]
 player.position.x=dock.x;player.position.z=dock.z
 capture(p,player,{zone:()=>'ice'})();assert.ok(p.due());assert.equal(p.state.spot.zone,'ice')
})
test('a drive is remembered as firm ground beside the vehicle; closed places keep the last spot',async()=>{
 const r=rig(),p=await r.open(),player=actor(),safe=(_z,_s,x,z)=>Math.hypot(x-2,z-2)>2.5
 player.position.x=2;player.position.z=2
 capture(p,player,{riding:()=>true,safe})()
 const {x,z}=p.state.spot,d=Math.hypot(x-2,z-2);assert.ok(d>2.5&&d<4,String(d))
 player.position.x=0;capture(p,player,{blocked:()=>true})();assert.equal(p.state.spot.x,x)
 assert.deepEqual(nearestSafe({zone:'home',seed:0,x:0,z:0},()=>true),{x:0,z:0})
 assert.equal(nearestSafe({zone:'home',seed:0,x:0,z:0},()=>false),null)
})
test('only friends in the same place receive frequent positions',()=>{
 const at=(zone,seed=0,more={})=>({role:0,zone,seed,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0,...more})
 assert.ok(seesPeer(at('home'),[at('ice'),at('home')]));assert.ok(!seesPeer(at('home'),[at('ice')]));assert.ok(!seesPeer(at('ice',1),[at('ice',2)]))
 assert.ok(!seesPeer(at('travel',0,{city:true}),[at('travel',0,{park:true})]));assert.ok(seesPeer(at('travel',0,{park:true}),[at('travel',0,{park:true})]))
 assert.ok(!seesPeer(at('room',0,{room:'a'}),[at('room',0,{room:'b'})]))
 assert.equal(poseInterval(false,true,false,true,false),apartInterval);assert.equal(poseInterval(false,true,false,true,true),500);assert.ok(apartInterval*2<8500)
})
