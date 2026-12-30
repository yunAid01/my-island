import {test} from 'node:test'
import assert from 'node:assert/strict'
import {notebooks} from '../src/world/quests/island-tale.ts'
import {readChoices} from '../src/world/supper/quest.ts'
import {chartPage,playChart} from '../src/world/supper/chart.ts'

const ids=notebooks.map(c=>c.id)
const full={heard:notebooks.flatMap(c=>c.clues.map(v=>v.key)),visited:ids,choices:Object.fromEntries(ids.map(id=>[id,0]))}
const move=(s,n)=>playChart(s,chartPage(s).step,n)
const route=[0,1,0,1,1,0,1,0,0]

test('the chart opens before travel, but every seal requires its actual island resolution',()=>{
 const start={heard:[],visited:[],choices:{}}
 assert.equal(chartPage(start).step,0)
 assert.equal(chartPage(start).scene.actions.length,1)
 const blocked={...start,choices:move(start,0).choices}
 assert.equal(chartPage(blocked).scene,undefined)
 assert.equal(chartPage(blocked).island,'moon')
 assert.equal(move(blocked,1),undefined)
 assert.equal(playChart(full,3,0),undefined)
 const visited=new Set()
 let s=full
 for(const correct of route){
  const {island,step}=chartPage(s)
  if(step){
   visited.add(island)
   const partial={...s,visited:ids.filter(id=>id!==island)}
   assert.equal(chartPage(partial).scene,undefined)
   assert.equal(move(partial,correct),undefined)
   assert.ok(move(s,1-correct).miss)
   assert.equal(move(s,1-correct).choices,undefined)
  }
  const next=move(s,correct).choices
  assert.equal(next.chart,step+1)
  s={...s,choices:readChoices(JSON.stringify(next))}
 }
 assert.deepEqual(visited,new Set(ids))
 assert.equal(chartPage(s).step,9)
 assert.equal(chartPage(s).scene,undefined)
 assert.equal(chartPage(s).island,'home')
 assert.equal(move(s,1),undefined)
})

test('three distinct confrontations use earned memories, reject skips and reveal both epilogues only at the end',()=>{
 for(const home of [0,1]){
  let s={...full,choices:{...full.choices,chart:9,home}}
  for(const correct of [1,0,1]){
   const page=chartPage(s)
   assert.equal(page.ending,undefined)
   assert.equal(page.boss,page.step-8)
   assert.ok(move(s,1-correct).miss)
   assert.equal(move(s,8),undefined)
   s={...s,choices:move(s,correct).choices}
  }
  const end=chartPage(s)
  assert.equal(end.ending.rank,'내일의 항해사')
  assert.match(end.ending.memory,home?/굴뚝/:/첫 손님/)
  assert.equal(end.history.length,12)
  assert.equal(move(s,0),undefined)
  assert.equal(chartPage({...s,heard:[]}).ending,undefined)
 }
 for(const chart of [-1,1.5,'12',13,Infinity])assert.deepEqual(readChoices(JSON.stringify({chart})),{})
 assert.equal(chartPage({...full,choices:{chart:12}}).step,1)
})
