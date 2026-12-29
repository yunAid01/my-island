import test from 'node:test'
import assert from 'node:assert/strict'
import {dailyWin,emptyLedger,forfeit,placeStake,readLedger,returnStakes,settleStake} from '../../../../src/world/cards/rooms/ledger.ts'
import {settle,stakes,validStake} from '../../../../src/world/cards/rooms/wager.ts'

test('stakes are a short list of small island miles; anything else is refused',()=>{
 for(const s of stakes)assert.ok(validStake(s));for(const s of [-10,5,51,100,'10',null,Infinity])assert.equal(validStake(s),false)
 assert.ok(Math.max(...stakes)<=50)
})
test('a round pays once, however often the page asks, and never below an empty purse',()=>{
 const p={miles:60},l=emptyLedger()
 assert.ok(placeStake(p,l,'a',50));assert.ok(placeStake(p,l,'a',50));assert.equal(p.miles,10)
 assert.equal(settleStake(p,l,'a',-200,'d1'),-60);assert.equal(p.miles,0)
 assert.equal(settleStake(p,l,'a',200,'d1'),0);assert.equal(p.miles,0);assert.equal(placeStake(p,l,'b',10),false)
})
test('winnings stop at the daily limit and start again the next day',()=>{
 const p={miles:100},l=emptyLedger()
 for(let i=0;i<4;i++){placeStake(p,l,'r'+i,50);settleStake(p,l,'r'+i,150,'d1')}
 assert.equal(p.miles,100+dailyWin);placeStake(p,l,'n',50);assert.equal(settleStake(p,l,'n',150,'d2'),150)
})
test('a vanished round returns the stake, a deserted one does not, a damaged note is forgotten',()=>{
 const p={miles:100},l=emptyLedger();placeStake(p,l,'gone',30);placeStake(p,l,'live',10)
 assert.equal(returnStakes(p,l,id=>id==='live'),30);assert.equal(p.miles,90);forfeit(l,'live');assert.equal(returnStakes(p,l,()=>false),0);assert.equal(p.miles,90)
 assert.deepEqual(readLedger({open:{x:-5,y:9999,z:30},day:'d',won:3}).open,{z:30});assert.deepEqual(readLedger('?'),emptyLedger())
})
test('a single loser feeds the table, a draw moves nothing, the dealer settles each seat alone',()=>{
 assert.deepEqual(settle(30,{seats:4,winners:[],loser:2}),[10,10,-30,10])
 assert.deepEqual(settle(30,{seats:3,winners:[0,1,2]}),[0,0,0]);assert.deepEqual(settle(10,{seats:3,winners:[0],house:[1,0,-1]}),[10,0,-10])
})
