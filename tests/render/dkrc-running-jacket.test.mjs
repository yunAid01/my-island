import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {clubModel} from '../../src/render/residents/club/model.ts'
import {runningJacket} from '../../src/render/residents/club/running-jacket.ts'
import {dkrcBadgeMaterial,dkrcBannerMaterial} from '../../src/render/plaza/dkrc-banner.ts'
test('each native runner wears the fitted shell only while running, without replacing face, hair, hand or personal clothing',()=>{
 for(const id of ['beomjin','seoyeon','taeyoung']){
  const rig=clubModel(new T.Group(),id),{body,head,rightHand,leftHand}=rig
  const original=head.children.slice(),outfit=body.getObjectByName('folk-outfit')
  runningJacket(rig,id,false);assert.equal(body.getObjectByName('dkrc-running-jacket'),undefined)
  runningJacket(rig,id,true)
  const jacket=body.getObjectByName('dkrc-running-jacket'),logos=jacket.children.filter(o=>o.name==='dkrc-jacket-logo')
  assert.equal(logos.length,2);assert.ok(logos.every(o=>o.material===dkrcBadgeMaterial()&&o.material.map===dkrcBannerMaterial().map))
  for(const hand of [leftHand,rightHand])assert.ok(hand.parent.getObjectByName('dkrc-running-sleeve').visible)
  assert.ok(outfit.visible);assert.deepEqual(head.children,original)
  runningJacket(rig,id,false);assert.equal(jacket.visible,false)
  for(const hand of [leftHand,rightHand])assert.equal(hand.parent.getObjectByName('dkrc-running-sleeve').visible,false)
  runningJacket(rig,id,true);assert.equal(body.getObjectByName('dkrc-running-jacket'),jacket)
 }
})
