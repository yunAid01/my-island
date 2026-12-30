import test from 'node:test'
import assert from 'node:assert/strict'
import {gemStart,gemPlay,gemCost,gemCard,gemLegal,jokerStart,jokerPlay,jokerWinner,rank,jokerCard} from '../../../../src/world/cards/rules/fair-cards.ts'
import {tableSession,validTable} from '../../../../src/world/fair/fair-table.ts'
test('gem purchases require actual stones, return cost to bank, and permanently discount their color',()=>{
 const g=gemStart()
 assert.equal(gemPlay(g,0,4),undefined)
 assert.equal(gemPlay(g,0,1),0);assert.equal(gemPlay(g,0,2),0)
 assert.equal(gemPlay(g,0,4),1);assert.equal(g.workshops[0][0],1);assert.deepEqual(g.owned,[[0],[],[],[]])
 assert.equal(g.bank[1],8);assert.equal(g.market[0],5);assert.equal(gemCost(g,0,3)[0],gemCard(3).cost[0]-1)
 for(let i=0;i<5;i++)gemPlay(g,0,3)
 gemPlay(g,0,0)
 assert.equal(gemLegal(g,0,1),false)
 assert.equal(gemPlay(g,0,12),0);assert.equal(gemLegal(g,0,1),true)
})
test('gem game online replay and both peers exchange turns through presence',()=>{
 let time=1;const a=tableSession(0,()=>time,()=>.5),b=tableSession(1,()=>time,()=>.5)
 const pose=(role,s)=>({role,zone:'travel',park:true,seed:0,x:0,z:0,y:0,yaw:0,action:'',age:0,wave:false,table:s.packet()})
 const tick=()=>{const peers=[pose(0,a),pose(1,b)];a.tick(peers);b.tick(peers)}
 assert.ok(a.host('gems'));tick();assert.ok(b.join(0));tick();tick();assert.ok(a.start());tick()
 assert.ok(a.play(1));time+=1400;tick();tick()
 assert.ok(b.play(2));tick();time+=1400;tick();tick()
 assert.deepEqual(a.view().board.gem,b.view().board.gem);assert.deepEqual(a.view().board.scores,b.view().board.scores)
 assert.ok(!b.play(1));assert.ok(a.play(2));time+=1400;tick();tick()
 assert.ok(b.play(9+2));tick();time+=1400;tick();tick()
 assert.ok(a.play(4));assert.equal(a.view().board.scores[0],1)
 time+=1400;tick();tick();assert.deepEqual(a.view().board.gem,b.view().board.gem);assert.deepEqual(b.view().board.gem.owned,[[0],[],[],[]])
})
test('joker game hides its local deck from presence, removes pairs, wins when other holds the joker',()=>{
 let state=1234567;const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/2**32}
 const j=jokerStart(rand)
 for(const hand of j.hands)assert.equal(new Set(hand.map(rank)).size,hand.length)
 assert.equal(j.hands.flat().filter(n=>n===jokerCard).length,1)
 let p=0
 for(let i=0;i<2000&&jokerWinner(j)<0;i++){
  assert.ok(jokerPlay(j,p,Math.floor(rand()*j.hands[1-p].length),rand));p=1-p
 }
 assert.ok(jokerWinner(j)>=0)
 assert.deepEqual(j.hands.flat(),[jokerCard])
 const a=tableSession(0,()=>1,rand)
 assert.equal(a.host('joker'),false);assert.equal(a.local('joker',3),false)
 assert.ok(a.local('joker',2));assert.equal(a.packet(),undefined)
 assert.equal(validTable({host:0,id:1,players:[0,1],game:'joker',log:null,busy:false},{role:0,zone:'travel',park:true}),false)
})
