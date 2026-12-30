import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {parkTickets} from '../../src/render/park/park-tickets.ts'
import {court,ticketHall} from '../../src/world/park/park-tickets.ts'
test('the ticket hall, ropes and staff stand inside the landing court',()=>{
 const s=new Scene(),tick=parkTickets(s);for(let i=0;i<200;i++)tick(i/60,{x:0,z:13},false)
 s.updateMatrixWorld(true)
 const hall=new Box3().setFromObject(s.getObjectByName('park-ticket-hall')),c=hall.getCenter(new Vector3())
 assert.ok(Math.hypot(c.x-ticketHall.x,c.z-ticketHall.z)<.4)
 const ropes=new Box3().setFromObject(s.getObjectByName('park-turnstile'))
 assert.ok(ropes.min.z>court.north-.5&&ropes.max.z<court.south+.8,'ropes stay on the plaza')
 assert.ok(Math.abs(ropes.min.x+court.side)<.3&&Math.abs(ropes.max.x-court.side)<.3)
 assert.ok(s.getObjectByName('animal-penguin')&&s.getObjectByName('animal-redpanda'))
})
test('the turnstile leaves stay shut without a pass and swing with one',()=>{
 const s=new Scene(),tick=parkTickets(s),leaf=()=>Math.abs(s.getObjectByName('park-turnstile').children[1].rotation.y)
 for(let i=0;i<120;i++)tick(i/60,{x:0,z:12},false);assert.ok(leaf()<.01)
 for(let i=120;i<300;i++)tick(i/60,{x:0,z:12},true);assert.ok(leaf()>1.2&&leaf()<=1.6)
})
