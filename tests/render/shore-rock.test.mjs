import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {shoreRockGeometry,shoreRockShade} from '../../src/render/land/shore-rock.ts'
import {rise} from '../../src/world/harbor/harbor.ts'
test('weathered sea rocks are 56 triangles, closed, deterministic and preserve the original local envelope',()=>{
 const a=shoreRockGeometry(1,1.2,.8,1),b=shoreRockGeometry(1,1.2,.8,1),c=shoreRockGeometry(2,1.2,.8,1)
 assert.equal(a.index.count/3,56)
 assert.deepEqual(a.attributes.position.array,b.attributes.position.array)
 assert.notDeepEqual(a.attributes.position.array,c.attributes.position.array)
 for(const [axis,limit] of [['x',1.2],['y',.8],['z',1]])assert.ok(a.boundingBox.min[axis]>=-limit&&a.boundingBox.max[axis]<=limit)
 const edges=new Map()
 for(let i=0;i<a.index.count;i+=3){const ids=[a.index.getX(i),a.index.getX(i+1),a.index.getX(i+2)]
  for(let j=0;j<3;j++){const key=[ids[j],ids[(j+1)%3]].sort((a,b)=>a-b).join(':');edges.set(key,(edges.get(key)??0)+1)}}
 assert.ok([...edges.values()].every(n=>n===2))
})
test('shore shade uses the actual waterline, with darker wet rock and no added geometry',()=>{
 const water=-.7*rise,p=new Vector3()
 assert.ok(shoreRockShade(water-1,p)<shoreRockShade(water+1,p))
 // A tilted rock's local front face is not mistaken for its dry cap.
 const face=new Vector3(0,0,1)
 assert.ok(shoreRockShade(water,face,.5,0)<shoreRockShade(water,face,-.5,0))
})
