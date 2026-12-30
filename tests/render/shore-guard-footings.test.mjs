import test from 'node:test'
import assert from 'node:assert/strict'
import {terrainMesh} from '../../src/render/land/garden-terrain-sample.ts'
import {northCliffConnectors,guardBase} from '../../src/render/highland/cliff-connectors.ts'
import {highlandCliffGuards,highlandLevel,northGuardConnectorPaths} from '../../src/world/homestead/highland.ts'

test('stone footings penetrate the drawn cliff under all four corners of every north guard',()=>{
 const sample=terrainMesh(false),points=highlandCliffGuards.filter(g=>g.north).flatMap(g=>[g.from,g.to])
 assert.ok(points.length>12)
 for(const [x,z] of [...points,...northGuardConnectorPaths.flat()]){
  const base=guardBase(x,z,sample)
  for(const i of [-.21,.21])for(const j of [-.21,.21])
   assert.ok(base<sample(x+i,z+j)-.04,x+','+z)
 }
 const supports=[]
 northCliffConnectors({box:(c,x,y,z,w,h)=>{if(w===.42)supports.push([x,y-h/2,z])},tube(){},pole(){}})
 assert.ok(supports.length>=12)
 for(const [x,y,z] of supports)assert.ok(y<sample(x,z)&&y<highlandLevel)
})
