import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {emptyRideGarden} from '../../src/render/park/park-empty-plot.ts'
test('empty ride garden fits inside existing blocked plot and uses one painted mesh',()=>{
 const g=new Group()
 const m=emptyRideGarden(g,1),b=new Box3().setFromObject(m)
 assert.equal(g.children.length,1)
 assert.ok(b.min.x>=-4&&b.max.x<=4&&b.min.z>=-4&&b.max.z<=4)
 assert.ok(b.max.y<1.5)
 assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
})
