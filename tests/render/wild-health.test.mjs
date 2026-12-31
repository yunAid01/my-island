import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {community,local} from '../../src/render/talk/community.ts'
import {errands} from '../../src/render/talk/errands.ts'
import {span,rise} from '../../src/world/travel/journey.ts'
import {slotCount} from '../../src/world/monsters/roster.ts'
import {healthOf} from '../../src/render/wildlife/wild-health.ts'

import {newcomersReady} from '../../src/render/monsters/monster.ts'
await newcomersReady()

function field(id='ice'){
 const root=new Group(),actor=new Group()
 root.scale.set(span,rise,span)
 const visit=community(root,id,0)
 visit(20000)
 const beasts=root.children.filter(m=>m.getObjectByName('monster-body'))
 const near=(target,t=0,dx=1)=>{
  // The network animation clock needn't match the local loot clock.
  visit(20000+t)
  target.getWorldPosition(actor.position)
  actor.position.x+=dx
  visit(20000+t,actor.position)
 }
 return {actor,root,near,visit,beasts}
}
function jobs(gear,forged,spend=()=>true,where=()=> 'ice'){
 const old=globalThis.document,mount={append(){}},home={gear:[0,gear,0],forged}
 globalThis.document={createElement:()=>({setAttribute(){},querySelector(){return {}}}),body:mount,head:mount}
 try{
  return {home,...errands(new Scene(),{state:()=>home,save:()=>true,spend},()=>{},()=>0,()=>{},null,where)}
 }finally{
  if(old===undefined)delete globalThis.document
  else globalThis.document=old
 }
}
const meter=m=>m.getObjectByName('wild-health')

test('only nearby field monsters wear billboards, including the flying variant',()=>{
 for(const id of ['ice']){
  const {root,visit,beasts,near}=field(id)
  assert.equal(beasts.length,slotCount)
  for(const model of root.children)if(!beasts.includes(model))assert.ok(!meter(model))
  for(const [i,model] of beasts.entries()){
   const bar=meter(model)
   assert.ok(bar?.isSprite)
   assert.equal(bar.material,meter(beasts.find(other=>healthOf(other).maxHp===healthOf(model).maxHp)).material)
   assert.ok(bar.material.map.isDataTexture)
   assert.equal(bar.visible,false)
   if(i<2){
    const height=bar.getWorldPosition(new Vector3()).y-model.getWorldPosition(new Vector3()).y
    assert.ok(height>(i?1.34:1.92)+.17&&height<(i?1.34:1.92)+.65)
   }
  }
  const model=beasts[0],bar=meter(model)
  near(model,0,5.99);assert.equal(bar.visible,true)
  near(model,0,6.01);assert.equal(bar.visible,false)
  model.visible=false
  near(model);assert.equal(bar.visible,false)
  assert.notEqual(local?.model,model)
  model.visible=true
  near(model);assert.equal(bar.visible,true)
  visit(20001);assert.equal(bar.visible,false)
 }
})

test('a strike changes only the target, keeps its meter briefly in view and resets it after respawn',()=>{
 const {actor,near,beasts}=field()
 const [m,other]=beasts,bar=meter(m),play=jobs(0,[])
 function hit(t){
  near(m,t)
  assert.equal(local.model,m)
  const action=play.tick('ice',0,t,actor,'sword')
  action.run()
  play.tick('ice',0,t+.13,actor,'sword')
  return action.label
 }
 const full=bar.material
 assert.match(hit(0),/♥ 8/)
 healthOf(m).hit(4)
 const amber=bar.material
 assert.notEqual(full,amber)
 assert.equal(meter(other).material,full)
 const third=play.tick('ice',0,.3,actor,'sword');assert.match(third.label,/♥ 3/);assert.equal(bar.material,amber)
 near(m,.8,8);assert.equal(bar.visible,true)
 near(m,5,8);assert.equal(bar.visible,false)
 assert.match(hit(6),/♥ 3/)
 const red=bar.material
 assert.ok(red!==amber&&red!==full)
 healthOf(m).hit(1)
 assert.match(hit(7),/♥ 1/)
 assert.equal(bar.visible,false)
 const tick=t=>play.tick('ice',0,t,actor,'sword')
 assert.equal(tick(7.1),undefined)
 tick(7.6);assert.equal(m.visible,false)
 near(m,56.9);tick(56.9);assert.equal(m.visible,false)
 // Back on its feet at another place, risen out of the ground.
 const old=m.position.clone();tick(57.2);near(m,57.3);assert.ok(m.position.distanceTo(old)>.05)
 near(m,58.3)
 assert.ok(m.visible&&bar.visible)
 assert.equal(bar.material,full)
 assert.match(tick(58.3).label,/♥ 8/)
})

test('matching forged weapons and pet hammers take off an extra segment each',()=>{
 const {actor,near,beasts}=field()
 const light=beasts.filter(m=>healthOf(m).maxHp===8)
 const results=[]
 for(const [i,[gear,forged]] of [[0,['spear']],[1,[]],[0,['sword']],[1,['sword']]].entries()){
  const play=jobs(gear,forged),m=light[i]
  near(m)
  const tick=t=>play.tick('ice',0,t,actor,'sword')
  tick(0).run();tick(.2)
  results.push(healthOf(m).hp)
 }
 assert.deepEqual(results,[7,6,6,5])
 assert.equal(meter(light[1]).material,meter(light[2]).material)
})

test('large expedition enemies have distinct sizes and a max-health meter that resets correctly',()=>{
 const {actor,near,beasts}=field('lava'),chief=beasts.find(m=>healthOf(m).maxHp===30),heavy=beasts.find(m=>healthOf(m).maxHp===25)
 assert.ok(chief&&heavy)
 assert.ok(chief.scale.x>beasts[0].scale.x*1.7&&heavy.scale.x>beasts[0].scale.x*2)
 const bar=meter(heavy),health=healthOf(heavy),full=bar.material
 near(heavy)
 assert.ok(bar.visible)
 const play=jobs(0,[],()=>true,()=> 'lava')
 near(heavy,0,2.8)
 const hit=play.tick('lava',0,0,actor,'sword')
 assert.ok(hit.label.includes("♥ 25/25"))
 hit.run();play.tick('lava',0,.13,actor,'sword')
 assert.equal(health.hp,24)
 assert.notEqual(bar.material,full)
 health.hit(30)
 assert.equal(health.hp,0)
 assert.equal(bar.visible,false)
 health.restore()
 assert.equal(health.hp,25)
 assert.equal(bar.material,full)
})

test('peaceful main island never creates or targets a wild monster',()=>{
 const {root,visit,beasts}=field('home')
 assert.equal(beasts.length,0)
 visit(20001,new Vector3(0,0,0))
 assert.equal(local,undefined)
 assert.ok(root.children.every(model=>!meter(model)))
})
test('defeat creates a single loot pickup with a fixed random roll, even when reusing the stale strike',()=>{
 const {actor,near,beasts}=field('ice'),m=beasts[0],awards=[]
 const play=jobs(0,[],(...args)=>{awards.push(args);return true})
 healthOf(m).hit(5)
 for(const t of [0,1,2]){
  near(m,t)
  const action=play.tick('ice',0,t,actor,'sword')
  action.run();play.tick('ice',0,t+.13,actor,'sword')
  assert.deepEqual(play.home.defeated,t===2?[[16],[]]:undefined)
  if(t===2)action.run()
 }
 assert.equal(healthOf(m).hp,0)
 // In the bag at the blow itself: leaving loses nothing, picking up adds nothing.
 assert.equal(awards.length,1);play.tick('ice',0,3.1,actor,'sword');play.tick('sky',0,3.2,actor,'sword')
 assert.equal(awards.length,1)
 assert.equal(awards[0][0],'loot')
 assert.ok(awards[0][2]>=12&&awards[0][2]<=26)
})