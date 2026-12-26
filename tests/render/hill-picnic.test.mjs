import test from 'node:test'
import assert from 'node:assert/strict'
import {terrainMesh} from '../../src/render/garden-terrain-sample.ts'
import {coastDescent,descentY} from '../../src/world/homestead/hill-park.ts'
import {joiner} from '../../src/render/house-kit.ts'
import {hillPicnic,shoreDescent} from '../../src/render/highland/picnic.ts'
test('picnic furnishing and coastal descent bake finite lightweight 3D geometry',()=>{
 const p=joiner(941);hillPicnic(p,6.9);shoreDescent(p)
 const m=p.bake('hill-picnic-preview'),g=m.geometry;g.computeBoundingBox()
 assert.ok(g.attributes.position.count>1000&&g.attributes.position.count<90000)
 for(const v of g.attributes.position.array)assert(Number.isFinite(v))
 assert.ok(g.boundingBox.min.z< -154.8&&g.boundingBox.max.z> -106)
 assert.ok(g.boundingBox.min.y<.65&&g.boundingBox.max.y>7.8)
})

test('the actual terrain triangle grid stays beneath the graded stone path',()=>{
 const sample=terrainMesh(),{x,half,top,end}=coastDescent
 for(let u=x-half+.1;u<x+half;u+=.15)for(let z=top;z>=end;z-=.15)assert.ok(sample(u,z)-descentY(z)<.045)
})
