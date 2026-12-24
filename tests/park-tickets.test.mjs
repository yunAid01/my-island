import test from 'node:test'
import assert from 'node:assert/strict'
import {ticketBooths,ticketGuide,nearTicketGuide,ticketGreeting} from '../src/world/park-tickets.ts'
import {parkClear} from '../src/world/theme-park.ts'
test('ticket booths sit outside the walkable park while the arrival aisle stays open',()=>{
 assert.equal(ticketBooths.length,2)
 for(const b of ticketBooths)assert.equal(parkClear(b.x,b.z),false)
 for(let z=6;z<=14;z++)assert.equal(parkClear(0,z),true,'centre aisle at z '+z)
 assert.equal(parkClear(ticketGuide.x,ticketGuide.z),true)
})
test('the ticket guide greets arrivals and mentions the ticket count',()=>{
 assert.equal(nearTicketGuide({x:ticketGuide.x+1,z:ticketGuide.z}),true)
 assert.equal(nearTicketGuide({x:ticketGuide.x+4,z:ticketGuide.z}),false)
 assert.match(ticketGreeting(37,0),/37/)
 assert.notEqual(ticketGreeting(5,0),ticketGreeting(5,1))
})
