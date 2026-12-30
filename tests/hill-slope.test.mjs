import test from 'node:test'
import assert from 'node:assert/strict'
import {hillSlope,slopeLength,slopeOpen,slopePoint,slopeY} from '../src/world/homestead/hill-slope.ts'
import {highlandLevel} from '../src/world/homestead/highland.ts'
import {wideBlocked,wideReserved} from '../src/world/homestead/reserved.ts'
import {railNear} from '../src/world/island-rail/line.ts'
import {railScale} from '../src/world/island-rail/size.ts'
import {railLevel} from '../src/world/homes/home.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {terrainMesh} from '../src/render/land/garden-terrain-sample.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'

const ground=(x,z)=>walkingGround('home',0,x,z)
test('one can walk up the slope over its whole width, never steeper than one in five',()=>{
 for(const l of [-1.7,0,1.7]){
  let last=ground(...slopePoint(0,l))
  for(let s=0;s<=slopeLength;s+=.25){const [x,z]=slopePoint(s,l),y=ground(x,z);assert.ok(y!==null&&!wideBlocked(x,z),[s,l].join());assert.ok(Math.abs(y-last)<.1,[s,l,y,last].join());last=y}
  assert.equal(last,highlandLevel)
 }
 for(let s=0;s<slopeLength-.5;s+=.5)assert.ok((slopeY(s+.5)-slopeY(s))*2<.2)
 const [a,b]=slopePoint(1),[u,v]=slopePoint(slopeLength-1)
 assertHomeRoute({x:a,z:b},{x:u,z:v},'up the slope')
})
test('its open edges are walls, and the ground beside them never sticks through the road',()=>{
 const sample=terrainMesh(false)
 for(let s=4.6;s<slopeOpen;s+=.5){
  for(const side of [-1,1])assert.equal(ground(...slopePoint(s,side*(hillSlope.half+.3))),null,[s,side].join())
  for(let l=-hillSlope.half;l<=hillSlope.half;l+=.38){const [x,z]=slopePoint(s,l);assert.ok(sample(x,z)<slopeY(s)-.01,[s,l,sample(x,z),slopeY(s)].join())}
 }
})
test('the road passes over the roof of the tunnel, and nothing can be built on it',()=>{
 for(let s=0;s<=slopeLength;s+=.5){
  const [x,z]=slopePoint(s),rail=railNear(x,z);assert.ok(wideReserved(x,z))
  if(rail&&rail.d<4*railScale)assert.ok(slopeY(s)-railLevel(rail.s)>4.4*railScale,[s,rail.d].join())
 }
})
