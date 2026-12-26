import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {runningFlag} from '../../src/render/residents/club/running-flag.ts'
import {dkrcBannerMaterial,dkrcBannerAspect} from '../../src/render/dkrc-banner.ts'
test('running banner grip stays attached to actual hand hierarchy while pose changes',()=>{
 const root=new T.Group(),body=new T.Group(),arm=new T.Group(),rightHand=new T.Group()
 root.add(body);body.add(arm);arm.add(rightHand)
 arm.position.set(-.34,.8,.015);rightHand.position.set(-.13,-.066,.085)
 const rig={root,body,rightHand}
 runningFlag(rig,1,true)
 const flag=rightHand.getObjectByName('dkrc-running-flag'),cloth=flag.getObjectByName('dkrc-running-cloth')
 assert.equal(flag.parent,rightHand);assert.equal(cloth.material,dkrcBannerMaterial())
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
