import test from 'node:test'
import assert from 'node:assert/strict'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {mineralPiece,clearCrystalCluster} from '../../src/render/forge/mineral-form.ts'
import {ores} from '../../src/world/forge/mine.ts'
test('minerals have deterministic distinct mesh silhouettes and finite bounded geometry',()=>{
 const signatures=[]
 for(let n=0;n<ores.length;n++){
  const k=joiner(12);mineralPiece(k,n,0,0,0);const m=k.bake('ore')
  m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,positions=m.geometry.attributes.position
  assert.ok(positions.count>0&&positions.count<2000)
  assert.ok([...positions.array].every(Number.isFinite))
  assert.ok(b.min.y>-.02&&b.max.y<.5)
  signatures.push([positions.count,b.max.y,b.max.x].join(':'));m.geometry.dispose()
 }
 assert.equal(new Set(signatures).size,ores.length)
 const k=joiner(12);clearCrystalCluster(k,0,0,0,1);assert.ok(k.bake('display-crystal').geometry.attributes.position.count>0)
})
