import test from 'node:test'
import assert from 'node:assert/strict'
import {cardRequest,cardView,leastSeats,mostSeats,onlineModes} from '../../../../src/world/cards/rooms/online-cards.ts'
import {petWait} from '../../../../src/world/cards/rooms/private-game.ts'
import {deal,overOf,petMove,verdict} from '../../../../src/world/cards/rooms/private-game.ts'
import {settle} from '../../../../src/world/cards/rooms/wager.ts'
import {newRound,act} from '../../../../src/world/cards/rules/standard-cards.ts'
const seeded=s=>{let x=s*7919;return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/2**32)}
const id='0123456789abcdef'

test('pets can finish every game at every table size, and a round never creates mileage among friends',()=>{
 for(const mode of onlineModes)for(let seats=leastSeats(mode);seats<=mostSeats(mode);seats++)for(let s=1;s<=6;s++){
  const rand=seeded(s);let g=deal(mode,seats,rand),steps=0
  while(!overOf(g)){assert.ok(steps++<3000,mode+' '+seats+' never ends');g=petMove(g,rand);assert.ok(g,mode+' '+seats+' stuck')}
  const v=verdict(g),miles=settle(30,v);assert.equal(miles.length,seats)
  if(!v.house)assert.ok(miles.reduce((a,b)=>a+b,0)<=0,mode)
  assert.ok(miles.every(n=>n>=-120))
 }
})
test('two friends and three pets share a table; pets move by themselves, slowly, and nobody else sees a hand',()=>{
 const rooms=[],rand=seeded(3);let now=1000
 const ask=(role,c)=>cardRequest(rooms,role,c,now,()=>id,rand)
 ask(0,{op:'create',mode:'one',seats:5,stake:0});ask(1,{op:'join',id});assert.ok(ask(0,{op:'start',id,rev:rooms[0].rev}).changed)
 const seen=[0,1].map(r=>cardView(rooms,r,now).room.game)
 assert.deepEqual(seen.map(g=>g.handCounts.length),[5,5]);assert.notDeepEqual(seen[0].hand,seen[1].hand)
 for(const g of seen)assert.equal(g.hands,undefined)
 // Both friends draw and pass; then three pets each take one pause.
 for(const r of [0,1])assert.ok(ask(r,{op:'move',id,rev:rooms[0].rev,command:'draw',selection:[],suit:'S'}).changed)
 assert.equal(cardView(rooms,0,now).room.game.turn,2)
 const rev=rooms[0].rev;ask(0,{op:'read'});assert.equal(rooms[0].rev,rev,'no move before the pause')
 now+=petWait(rooms[0].game)+1;ask(0,{op:'read'});assert.equal(rooms[0].rev,rev+1)
 ask(1,{op:'read'});assert.equal(rooms[0].rev,rev+1,'two polls at once are one move')
})
test('a one-card round cannot be won with an attack card',()=>{
 const s=newRound('one',seeded(1),2);s.hands[0]=[{suit:'S',rank:2}];s.discard=[{suit:'S',rank:9}];s.suit='S';s.penalty=0;s.declared=true;s.turn=0
 act(s,'play',[0]);assert.equal(s.finished,false);assert.equal(s.hands[0].length>=1,true)
})
