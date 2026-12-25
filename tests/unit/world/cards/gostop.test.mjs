import test from 'node:test'
import assert from 'node:assert/strict'
import {hwatu,startGostop,scoreGostop,playGostop,gostopView,gostopLegal} from '../../../../src/world/cards/rules/gostop.ts'
const rand=()=>0.35
test('original 48 unique cards in twelve months, score kinds and bonuses',()=>{
 assert.equal(hwatu.length,48)
 assert.equal(new Set(hwatu.map(c=>c.id)).size,48)
 for(let m=1;m<=12;m++) assert.equal(hwatu.filter(c=>c.month===m).length,4)
 const ids=(months,kind)=>hwatu.filter(c=>months.includes(c.month)&&c.kind===kind).map(c=>c.id)
 assert.equal(scoreGostop(ids([1,3,8],'bright')).total,3)
 assert.equal(scoreGostop(ids([1,3,12],'bright')).total,2)
 assert.equal(scoreGostop(ids([2,4,8],'animal')).total,5)
 assert.equal(scoreGostop(ids([1,2,3],'ribbon')).total,3)
 assert.equal(scoreGostop(ids([1,3,8,11,12],'bright')).total,15)
})
test('deal, turn legality and hidden hands',()=>{
 for(const n of [2,3]){
  const g=startGostop(n,rand),v=gostopView(g,0)
  assert.equal(g.hands[0].length,n===2?10:7)
  assert.equal(g.table.length,n===2?8:6)
  assert.equal(v.stockCount,n===2?20:21)
  assert.equal(v.hand.length,g.hands[0].length)
  assert.ok(!('hands' in v)&&!('stock' in v))
  assert.equal(playGostop(g,1,{type:'play',card:g.hands[1][0]}),null)
  assert.equal(playGostop(g,0,{type:'stop'}),null)
 }
})
test('card conservation, legal choices, end of match and go-stop flow',()=>{
 let reached=0
 for(let n of [2,3])for(let seed=1;seed<=30;seed++){
  let x=seed
  let g=startGostop(n,()=>((x=(x*1664525+1013904223)>>>0)/2**32))
  for(let step=0;step<100;step++){
   const all=[...g.stock,...g.table,...g.hands.flat(),...g.captured.flat(),...(g.pending?[g.pending.card]:[])]
   assert.equal(all.length,48);assert.equal(new Set(all).size,48)
   if(g.phase==='ended')break
   const actions=gostopLegal(g,g.turn);assert.ok(actions.length)
   if(g.phase==='decision'){
    reached++;assert.ok(scoreGostop(g.captured[g.turn]).total>= (n===2?7:3))
    const stop=playGostop(g,g.turn,{type:'stop'})
    assert.equal(stop.phase,'ended');assert.equal(stop.winner,g.turn)
   }
   const next=playGostop(g,g.turn,actions[0]);assert.ok(next);g=next
  }
  assert.equal(g.phase,'ended')
 }
 assert.ok(reached>0)
})