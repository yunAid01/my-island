import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {runningFlag} from '../../src/render/residents/club/running-flag.ts'
import {dkrcHandheldBannerMaterial,dkrcBannerAspect} from '../../src/render/plaza/dkrc-banner.ts'
import {dkrcMonoTexture} from '../../src/render/plaza/dkrc-mono-texture.ts'
test('running banner grip stays attached to actual hand hierarchy while pose changes',()=>{
 const root=new T.Group(),body=new T.Group(),arm=new T.Group(),rightHand=new T.Group()
 root.add(body);body.add(arm);arm.add(rightHand)
 arm.position.set(-.34,.8,.015);rightHand.position.set(-.13,-.066,.085)
 const rig={root,body,rightHand}
 runningFlag(rig,1,true)
 const flag=rightHand.getObjectByName('dkrc-running-flag'),cloth=flag.getObjectByName('dkrc-running-cloth')
 assert.equal(flag.parent,rightHand);assert.equal(cloth.material,dkrcHandheldBannerMaterial());assert.equal(cloth.material.map,dkrcMonoTexture())
 assert.ok(cloth.geometry.parameters.width>=2.98)
 assert.equal(flag.getObjectByName('dkrc-running-pole').geometry.parameters.height,2.36)
 assert.ok(Math.abs(cloth.position.x+cloth.geometry.parameters.width/2)<1e-8)
 assert.equal(cloth.geometry.parameters.width/cloth.geometry.parameters.height,dkrcBannerAspect)
 const check=()=>assert.ok(flag.getObjectByName('dkrc-running-grip').getWorldPosition(new T.Vector3()).distanceTo(rightHand.getWorldPosition(new T.Vector3()))<1e-8)
 check()
 const first=flag.getWorldPosition(new T.Vector3());root.position.set(1,6.9,-120);root.rotation.y=.6;body.rotation.x=.12
 runningFlag(rig,2,true);check()
 assert.notDeepEqual(flag.getWorldPosition(new T.Vector3()),first)
 assert.equal(rightHand.children.filter(o=>o.name==='dkrc-running-flag').length,1)
 runningFlag(rig,3,false);assert.equal(flag.visible,false)
 runningFlag(rig,4,true);assert.equal(flag.visible,true);assert.equal(rightHand.getObjectByName('dkrc-running-flag'),flag)
})

import {clubModel} from '../../src/render/residents/club/model.ts'
import {everydayAct} from '../../src/render/residents/life/everyday-act.ts'
import {clubAt,clubStay} from '../../src/world/residents/club/days.ts'
import {groupRunTiming} from '../../src/world/residents/club/group-run.ts'
import {selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'
import {highlandTrees} from '../../src/world/homestead/highland.ts'
import {skullAt} from '../../src/render/residents/family/hair.ts'
import {skullPower} from '../../src/render/people/folk-rig.ts'
test('enlarged running cloth stays above ground and clear of the head, followers and actual tree crowns throughout both laps',()=>{
 selectHillHamlet(4)
 try{
  const rig=clubModel(new T.Group(),'beomjin'),timing=groupRunTiming(clubStay*3),v=new T.Vector3()
  let tree=Infinity,other=Infinity,self=Infinity,low=Infinity,full=0,n=0
  for(let t=timing.run;t<timing.rest;t+=.1){
   const lead=clubAt('beomjin',t),others=['seoyeon','taeyoung'].map(id=>clubAt(id,t))
   rig.root.position.set(lead.x,6.9,lead.z);rig.root.rotation.y=lead.yaw
   rig.animate(t,lead.speed,false);everydayAct(rig,'run',t,5,false);runningFlag(rig,t,true);rig.root.updateWorldMatrix(true,true)
   const cloth=rig.root.getObjectByName('dkrc-running-cloth'),p=cloth.geometry.getAttribute('position')
   if(cloth.userData.scale===1)full++;n++
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);cloth.localToWorld(v);low=Math.min(low,v.y)
    for(const a of others)other=Math.min(other,Math.hypot(v.x-a.x,v.z-a.z))
    for(const [x,z] of highlandTrees)tree=Math.min(tree,Math.hypot(v.x-x,v.z-z))
    rig.head.worldToLocal(v);if(Math.abs(v.y)>.56)continue
    const [w,d]=skullAt(v.y),distance=Math.abs(v.x/w)**(2/skullPower)+Math.abs(v.z/d)**(2/skullPower)
    self=Math.min(self,distance)
   }
  }
  assert.ok(tree>2.55&&other>2&&self>1.4&&low>8,JSON.stringify({tree,other,self,low}))
  assert.ok(full/n>.75)
 }finally{selectHillHamlet(0)}
})
