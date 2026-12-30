import test from 'node:test'
import assert from 'node:assert/strict'
import {beforeTurnstile,buyPass,court,dayPass,farewell,hasPass,nearPassGuide,nearTicketWindow,passGuide,sellerLine,ticketGreeting,ticketWindow,turnstile} from '../src/world/park/park-tickets.ts'
import {parkClear,parkGoal,readPark} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
const noon=Date.UTC(2026,11,25,3)
const fresh=()=>readPark(null)

test('a day pass is paid once in miles, brings ride tickets and lasts until midnight in Korea',()=>{
 const park=fresh(),wallet={miles:dayPass.cost+4},before=park.tickets
 assert.equal(hasPass(park,noon),false)
 assert.equal(buyPass(wallet,park,noon),true)
 assert.equal(wallet.miles,4);assert.equal(park.tickets,before+dayPass.gift)
 assert.equal(buyPass({miles:999},park,noon),false,'never charged twice in a day')
 assert.equal(hasPass(park,Date.UTC(2026,11,25,14,59)),true)
 assert.equal(hasPass(park,Date.UTC(2026,11,25,15)),false)
})
test('too few miles change nothing',()=>{
 const park=fresh(),wallet={miles:dayPass.cost-1},tickets=park.tickets
 assert.equal(buyPass(wallet,park,noon),false)
 assert.deepEqual([wallet.miles,park.tickets,park.pass],[dayPass.cost-1,tickets,undefined])
})
test('the pass survives a reload, and old or broken saves still open',()=>{
 const park=fresh();buyPass({miles:100},park,noon)
 assert.equal(hasPass(readPark(JSON.stringify(park)),noon),true)
 const old={sites:[null,null,null,null],tickets:7,best:2}
 assert.deepEqual(readPark(JSON.stringify(old)),old)
 assert.deepEqual(readPark(JSON.stringify({...old,pass:'soon'})),old)
})
test('ropes close the court so the turnstile is the only way through',()=>{
 for(let z=6;z<=14;z+=.25)assert.equal(parkClear(0,z),true,'centre aisle at z '+z)
 const shut=(x,z)=>parkClear(x,z)&&beforeTurnstile(x,z)
 assert.ok(route({x:0,z:13},ticketWindow,shut).length,'the window is reachable without a pass')
 assert.equal(shut(0,turnstile.z),false)
 // With the turnstile itself sealed, nothing leaks around the ropes.
 const sealed=(x,z)=>parkClear(x,z)&&!(Math.abs(x)<=turnstile.half&&Math.abs(z-turnstile.z)<.5)
 assert.equal(route({x:0,z:13},{x:0,z:8},sealed).length,0)
 for(const i of [4,7,8,6])assert.ok(route({x:0,z:13},parkGoal(i),parkClear).length,'open road to '+i)
 assert.ok(parkClear(court.side+1.2,13)&&parkClear(-court.side-1.2,13),'the plaza beside the court stays open')
})
test('seller and guide speak where they stand',()=>{
 assert.equal(nearTicketWindow(ticketWindow),true);assert.equal(nearTicketWindow({x:2,z:13}),false)
 assert.equal(nearPassGuide({x:passGuide.x-.8,z:passGuide.z+.5}),true)
 assert.match(ticketGreeting(37,0),/37/)
 assert.notEqual(sellerLine(0),sellerLine(1));assert.match(farewell(2),/나갈까요/)
})
