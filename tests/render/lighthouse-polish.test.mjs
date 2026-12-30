import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {lighthouseShaft} from '../../src/render/highland/lighthouse-masonry.ts'
import {lighthouseLantern} from '../../src/render/highland/lighthouse-lantern.ts'
import {lighthouse} from '../../src/render/highland/lighthouse.ts'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {seaSeats,tower} from '../../src/world/homestead/lighthouse.ts'
import {highlandLevel} from '../../src/world/homestead/highland.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {duskLevel} from '../../src/render/parts/window-glow.ts'

test('dressed stone stays inside the old shaft radius and has outward facing bevels',()=>{
 const k=joiner(953);lighthouseShaft(k)
 const geo=k.bake('shaft').geometry,{position,normal}=geo.attributes
 let outward=0
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i)
  assert.ok(Math.hypot(x,z)<=4.01,'shaft encroaches into stair')
  if(x*normal.getX(i)+z*normal.getZ(i)>0)outward++
 }
 assert.ok(outward>position.count*.9)
})
test('Fresnel lamp, cabinet and transparent glazing remain centred on the existing beam',()=>{
 const g=lighthouseLantern(joiner(961)),lens=g.getObjectByName('tower-fresnel-lens'),pane=g.getObjectByName('tower-lantern-pane')
 assert.equal(lens.position.y,tower.height+1.65)
 assert.equal(pane.material.forceSinglePass,true)
 assert.equal(pane.material.depthWrite,false)
 const old=duskLevel.value
 try{
  duskLevel.value=0;lens.onBeforeRender();const day=lens.material.emissiveIntensity
  duskLevel.value=1;lens.onBeforeRender();assert.ok(lens.material.emissiveIntensity>day)
 }finally{duskLevel.value=old}
 assert.equal(g.children.length,2)
})
test('every original sea seat still hides the entire lantern and beam; exiting restores it',t=>{
 const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true}),old=globalThis.document
 globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx})}
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 const root=new T.Group();root.scale.set(span,rise,span)
 const tick=lighthouse(root),lamp=root.getObjectByName('tower-lantern')
 for(const seat of seaSeats){
  tick(2,{...seat,y:highlandLevel+tower.height});assert.equal(lamp.visible,false)
  tick(2,{x:0,y:0,z:0});assert.equal(lamp.visible,true)
 }
})
