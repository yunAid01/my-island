import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {parkIsland} from '../../src/render/park-island.ts'
import {parkTickets} from '../../src/render/park-tickets.ts'
import {fitParkProps,parkPeople} from '../../src/render/park-scale.ts'

const measure=o=>{const b=new Box3().setFromObject(o);return {b,c:b.getCenter(new Vector3()),h:b.max.y-b.min.y}}
test('carts and booths are sized for park people, standing on the same spot',()=>{
 const s=new Scene();parkIsland(s);parkTickets(s)
 const before=new Map()
 s.traverse(o=>{if(/^park-(popcorn-cart|ticket-booth)$/.test(o.name))before.set(o,measure(o))})
 assert.ok(before.size>=3)
 fitParkProps(s)
 const person=1.86*parkPeople
 for(const [o,a] of before){
  const z=measure(o)
  assert.ok(Math.abs(z.b.min.y-a.b.min.y)<1e-6,'still on the ground '+o.name)
  assert.ok(Math.hypot(z.c.x-a.c.x,z.c.z-a.c.z)<1e-6,'same place '+o.name)
  assert.ok(z.h/person>1.2&&z.h/person<2.2,o.name+' '+(z.h/person).toFixed(2)+' people tall')
 }
 fitParkProps(s)
 for(const [o,a] of before)assert.ok(Math.abs(measure(o).h-a.h*parkPeople)<1e-6,'fitting twice changes nothing')
})
