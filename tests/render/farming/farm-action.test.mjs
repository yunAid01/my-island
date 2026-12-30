import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {plotCenters} from '../../../src/render/homes/homestead.ts'
import {settlementView} from '../../../src/render/homes/settlement-view.ts'
import {settlement} from '../../../src/world/land/settlement.ts'

test('farm actions meet the selected bed at contact while both feet stay planted',()=>{
 for(const park of [false,true]){
  const actor=friend(new Scene(),park)
  const root=actor.root,grip=root.getObjectByName('farm-grip'),pod=root.getObjectByName('farm-pod')
  const drops=root.getObjectsByProperty('name','watering-drop')
  const legs=root.getObjectByName('portrait-body').children.filter(o=>o.position.y===.4)
  assert.equal(legs.length,2)
  root.rotation.y=Math.PI
  for(const [x,z] of plotCenters){
   root.position.set(x,0,z+1.34)
   const center=new Vector3(x,.18,z)
   function pose(action,t){
    actor.animate(t,0,false)
    actor.work(action,t)
    root.updateMatrixWorld(true)
    legs.forEach((leg,i)=>{
     const sole=leg.localToWorld(new Vector3(0,-.4,0))
     assert.ok(sole.distanceTo(new Vector3(x+(i?-.18:.18),0,z+1.34))<.001)
    })
   }
   pose('dig',.55)
   const tip=()=>root.getObjectByName('working-shovel').localToWorld(new Vector3(0,0,1.22))
   assert.ok(tip().y>.65)
   pose('dig',.9)
   assert.ok(tip().distanceTo(center)<.12,tip().toArray().join(','))
   pose('dig',1.25)
   assert.ok(tip().y>.45)
   for(const action of ['plant','harvest']){
    pose(action,.9)
    assert.ok(pod.visible&&pod.scale.x>0)
    assert.ok(pod.getWorldPosition(new Vector3()).distanceTo(center)<.18)
   }
   pose('water',.6)
   const spout=grip.localToWorld(new Vector3(0,-.045,.784))
   assert.ok(spout.y>.36)
   assert.ok(drops.some(d=>d.visible&&d.getWorldPosition(new Vector3()).distanceTo(spout)<.005))
   pose('water',.9)
   assert.ok(drops.some(d=>d.visible&&d.getWorldPosition(new Vector3()).distanceTo(center)<.035))
   pose('water',1.4)
   assert.ok(drops.every(d=>!d.visible))
  }
 }
})

test('the caller controls the garden state and the clock, without a second animation delay',()=>{
 const home=new Scene(),draw=settlementView(home,[]),s=settlement(null)
 s.plots[1]={dug:true,crop:1,watered:-1}
 draw(s,0,'plant',1,.1,10000)
 assert.ok(home.getObjectByName('plot-1').getObjectByName('crop-1-stage-0')?.visible)
 s.plots[1].watered=10000
 draw(s,0,'water',1,1,11000)
 assert.ok(home.getObjectByName('plot-1').getObjectByName('crop-1-stage-1')?.visible)
})

test('watering contact splash begins at the existing ground landing and clears without a new network state',()=>{
 const actor=friend(new Scene(),false),root=actor.root
 const splash=root.getObjectByName('watering-contact-splash')
 actor.work('water',.75);assert.equal(splash.visible,false)
 actor.work('water',.94);assert.equal(splash.visible,true);assert.ok(splash.count<=6)
 actor.work('water',2.1);assert.equal(splash.visible,false)
 actor.work('dig',.94);assert.equal(splash.visible,false)
 actor.work('',0);assert.equal(splash.visible,false)
})
