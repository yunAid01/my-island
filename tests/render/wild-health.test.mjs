import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {community,local} from '../../src/render/community.ts'
import {errands} from '../../src/render/errands.ts'
import {span,rise} from '../../src/world/journey.ts'
import {settle} from '../../src/world/community.ts'
import {healthOf} from '../../src/render/wild-health.ts'

function field(id='home'){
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
function jobs(gear,forged){
 const old=globalThis.document
 const mount={append(){}}
 globalThis.document={createElement:()=>({setAttribute(){},querySelector(){return {}}}),body:mount,head:mount}
 try{
  return errands(new Scene(),{state:()=>({gear:[0,gear,0],forged}),spend(){}},()=>{},()=>0,()=>{})
 }finally{
  if(old===undefined)delete globalThis.document
  else globalThis.document=old
 }
}
const meter=m=>m.getObjectByName('wild-health')

test('only nearby field monsters wear billboards, including the flying variant',()=>{
 for(const id of ['home','ice']){
  const {root,visit,beasts,near}=field(id)
  const wildlife=settle(id,0).wild
  assert.equal(beasts.length,wildlife.filter(p=>!p.rare).length)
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
  const action=play.tick('home',0,t,actor,'sword')
  action.run()
  return action.label
 }
 const full=bar.material
 assert.match(hit(0),/♥ 3/)
 const amber=bar.material
 assert.notEqual(full,amber)
 assert.equal(meter(other).material,full)
 assert.match(hit(.3),/♥ 2/)
 assert.equal(bar.material,amber)
 near(m,.8,8);assert.equal(bar.visible,true)
 near(m,5,8);assert.equal(bar.visible,false)
 assert.match(hit(6),/♥ 2/)
 const red=bar.material
 assert.ok(red!==amber&&red!==full)
 assert.match(hit(7),/♥ 1/)
 assert.equal(bar.visible,false)
 const tick=t=>play.tick('home',0,t,actor,'sword')
 assert.equal(tick(7.1),undefined)
 tick(7.6);assert.equal(m.visible,false)
 near(m,56.9);tick(56.9);assert.equal(m.visible,false)
 tick(57.1)
 near(m,57.2)
 assert.ok(m.visible&&bar.visible)
 assert.equal(bar.material,full)
 assert.match(tick(57.2).label,/♥ 3/)
})

test('matching forged weapons and pet hammers take off an extra segment each',()=>{
 const {actor,near,beasts}=field()
 const results=[]
 for(const [i,[gear,forged]] of [[0,['spear']],[1,[]],[0,['sword']],[1,['sword']]].entries()){
  const play=jobs(gear,forged),m=beasts[i]
  near(m)
  const tick=t=>play.tick('home',0,t,actor,'sword')
  tick(0).run()
  results.push(tick(.2)?.label.slice(-1))
  assert.equal(meter(m).visible,i!==3)
 }
 assert.deepEqual(results,['2','1','1',undefined])
 assert.equal(meter(beasts[1]).material,meter(beasts[2]).material)
})

test('large expedition enemies have distinct sizes and a max-health meter that resets correctly',()=>{
 const {actor,near,beasts}=field('lava'),chief=beasts.find(m=>healthOf(m).maxHp===12),heavy=beasts.find(m=>healthOf(m).maxHp===10)
 assert.ok(chief&&heavy)
 assert.ok(chief.scale.x>beasts[0].scale.x*1.7&&heavy.scale.x>beasts[0].scale.x*2)
 const bar=meter(heavy),health=healthOf(heavy),full=bar.material
 near(heavy)
 assert.ok(bar.visible)
 const play=jobs(0,[])
 near(heavy,0,2.8)
 const hit=play.tick('lava',0,0,actor,'sword')
 assert.ok(hit.label.includes("♥ 10/10"))
 hit.run()
 assert.equal(health.hp,9)
 assert.notEqual(bar.material,full)
 health.hit(20)
 assert.equal(health.hp,0)
 assert.equal(bar.visible,false)
 health.restore()
 assert.equal(health.hp,10)
 assert.equal(bar.material,full)
})
