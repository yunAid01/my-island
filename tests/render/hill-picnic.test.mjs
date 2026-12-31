import test from 'node:test'
import assert from 'node:assert/strict'
import {coastBed,coastPierPileBottom,coastRockSites} from '../../src/render/highland/shore-stairs-rocks.ts'
import {Raycaster,Vector3} from 'three'
import {terrainMesh} from '../../src/render/land/garden-terrain-sample.ts'
import {coastDescent,descentY,descentTreads,hillPier} from '../../src/world/homestead/hill-park.ts'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {hillPicnic,shoreDescent} from '../../src/render/highland/picnic.ts'
test('picnic furnishing and coastal descent bake finite lightweight 3D geometry',()=>{
 const p=joiner(941);hillPicnic(p,6.9);shoreDescent(p)
 const m=p.bake('hill-picnic-preview'),g=m.geometry;g.computeBoundingBox()
 assert.ok(g.attributes.position.count>1000&&g.attributes.position.count<90000)
 for(const v of g.attributes.position.array)assert(Number.isFinite(v))
 assert.ok(g.boundingBox.min.z<=hillPier.front+.01&&g.boundingBox.max.z> -119)
 assert.ok(g.boundingBox.min.y<-2&&g.boundingBox.max.y>7.8)
})

test('the actual terrain triangle grid stays beneath the graded stone path',()=>{
 const sample=terrainMesh(),{x,half,top,end}=coastDescent
 for(let u=x-half+.1;u<x+half;u+=.15)for(let z=top;z>=end;z-=.15)assert.ok(sample(u,z)-descentY(z)<.045)
})

test('every step has a truly horizontal visible cap at its collision height',()=>{
 const p=joiner(941);shoreDescent(p);const m=p.bake('stair-proof');m.updateMatrixWorld();
 const ray=new Raycaster(),down=new Vector3(0,-1,0)
 for(const t of descentTreads)for(const fraction of [.25,.75]){
  const z=t.top+(t.end-t.top)*fraction;ray.set(new Vector3(coastDescent.x,t.y+.15,z),down)
  const hit=ray.intersectObject(m)[0];assert.ok(hit&&Math.abs(hit.point.y-t.y)<.008,JSON.stringify({z,y:t.y,hit:hit?.point.y}))
 }
})

test('irregular decorative rocks avoid the stair corridor and open cast edge; pier piles extend into the local bed',()=>{
 const rocks=coastRockSites();assert.ok(rocks.length>=24&&rocks.length<=36)
 for(const r of rocks){
  const radius=Math.hypot(r.w,r.d)
  if(r.z>=-155)assert.ok(Math.abs(r.x-coastDescent.x)-radius>coastDescent.half+.18)
  else assert.ok(r.y+r.h*.97<=hillPier.y-.35&&r.z-radius>hillPier.front+1)
 }
 for(const z of [hillPier.back-.6,(hillPier.back+hillPier.front)/2,hillPier.front+.6])for(const x of [hillPier.left+.55,16.2,hillPier.right-.55])assert.ok(coastPierPileBottom(x,z)<coastBed(x,z)-.25)
})
