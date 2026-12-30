import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {community,local,company} from '../../src/render/talk/community.ts'
import {errands} from '../../src/render/talk/errands.ts'
import {span,rise} from '../../src/world/travel/journey.ts'
import {healthOf} from '../../src/render/wildlife/wild-health.ts'

test('actual opted-in errands waits for contact, sends canonical slot, and never creates local loot even after failed response',()=>{
 const old=globalThis.document,mount={append(){}}
 try{
  const root=new Group(),stage=new Scene(),actor=new Group();root.scale.set(span,rise,span);stage.add(root)
  const region='ice',visit=community(root,region,0);visit(20000)
  globalThis.document={hidden:false,createElement:()=>({setAttribute(){},querySelector(){return {}}}),body:mount,head:mount}
  const target=root.children.find(m=>m.getObjectByName('monster-body')),health=healthOf(target)
  let ready=false,hasRow=false,remoteHp=health.maxHp,attacks=0,refreshes=0,reward=0,expected
  const hunt={fresh:()=>ready,entry:(r,s,slot,maxHp)=>hasRow&&slot===expected?{hp:remoteHp,maxHp}:undefined,can:()=>ready,
   refresh:async()=>{refreshes++},tick(){},attack:async(r,s,slot,max)=>{assert.deepEqual([r,s,slot,max],[region,0,expected,health.maxHp]);attacks++;return false}}
  const near=t=>{const doc=globalThis.document;delete globalThis.document;try{visit(20000+t);target.getWorldPosition(actor.position);actor.position.x+=.4;visit(20000+t,actor.position)}finally{globalThis.document=doc}}
  near(0);expected=local.fieldSlot
  const play=errands(stage,{state:()=>({gear:[0,0,0]}),spend(){reward++;return true}},()=>{},()=>0,()=>{},null,()=>region,hunt)
  near(0);assert.equal(target.visible,false,'unconfirmed roster cannot display a local monster')
  hasRow=true;near(0);assert.equal(target.visible,true,'known stale encounter can be refreshed')
  assert.equal(play.tick(region,0,0,actor,'sword').label,'공동 사냥 연결 확인');play.tick(region,0,0,actor,'sword').run();assert.equal(refreshes,1)
  ready=true;near(1);play.tick(region,0,1,actor,'sword').run()
  assert.equal(health.hp,health.maxHp);assert.equal(attacks,0)
  near(1.1);play.tick(region,0,1.1,actor,'sword');assert.equal(attacks,0)
  near(1.3);play.tick(region,0,1.3,actor,'sword');assert.equal(attacks,1);assert.equal(health.hp,health.maxHp)
  remoteHp=0;near(2);play.tick(region,0,2,actor,'sword');assert.equal(health.hp,0);assert.equal(target.visible,false)
  near(52);play.tick(region,0,52,actor,'sword');assert.equal(reward,0);assert.equal(target.visible,false)
  remoteHp=health.maxHp;near(53);assert.equal(target.visible,true);assert.equal(health.hp,health.maxHp)
 }finally{company.hunt=undefined;company.voice=undefined;if(old===undefined)delete globalThis.document;else globalThis.document=old}
})
