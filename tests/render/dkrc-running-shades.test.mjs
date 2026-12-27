import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {clubModel} from '../../src/render/residents/club/model.ts'
import {runningShades} from '../../src/render/residents/club/wear.ts'
test('Beomjin moves his existing glasses to eye height only while running, then restores them',()=>{
 const rig=clubModel(new T.Group(),'beomjin'),glasses=rig.head.getObjectByName('club-shades'),face=rig.head.getObjectByName('club-face')
 assert.ok(glasses&&face);const original=glasses.position.clone();const before=glasses.children.slice()
 runningShades(rig.head,true);const fitted=rig.head.getObjectByName('club-eye-shades');assert.ok(fitted.visible&&!glasses.visible)
 const right=fitted.getObjectByName('club-eye-lens-r'),left=fitted.getObjectByName('club-eye-lens-l')
 right.geometry.computeBoundingBox();left.geometry.computeBoundingBox()
 const r=right.geometry.boundingBox,l=left.geometry.boundingBox
 assert.equal(r.max.y,l.max.y);assert.equal(r.min.y,l.min.y);assert.ok(Math.abs(r.min.x+l.max.x)<1e-7);assert.ok(Math.abs(r.max.x+l.min.x)<1e-7)
 for(const [x,y] of [[-.4575,-.1186],[.079,-.0864]]){const b=x<0?r:l;assert.ok(x>b.min.x&&x<b.max.x&&y>b.min.y&&y<b.max.y)}
 assert.deepEqual(glasses.children,before);assert.equal(rig.head.getObjectByName('club-face'),face)
 runningShades(rig.head,false);assert.deepEqual(glasses.position,original);assert.ok(glasses.visible&&!fitted.visible)
 runningShades(rig.head,true);assert.equal(rig.head.getObjectByName('club-shades'),glasses);assert.equal(rig.head.getObjectByName('club-eye-shades'),fitted)
})
