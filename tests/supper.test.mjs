import {test} from 'node:test'
import assert from 'node:assert/strict'
import {notebooks} from '../src/world/quests/island-tale.ts'
import {chronicle} from '../src/world/quests/island-chronicle.ts'
import {landmarkEpisodes} from '../src/world/quests/landmark-episodes.ts'
import {supperQuest,decideSupper,supperEnding,readChoices} from '../src/world/supper/quest.ts'

const islands=notebooks.map(c=>c.id)
const heard=notebooks.flatMap(c=>c.clues.map(v=>v.key))
const all={heard,visited:islands,choices:{}}
const finish=n=>islands.reduce((choices,id)=>decideSupper(id,n,{...all,choices}),{})

test('each local dispute has two bonds covering four real residents and a discoverable place',()=>{
 const routes=new Set()
 for(const {id,clues} of notebooks){
  const empty=supperQuest(id,{heard:[],visited:[],choices:{}})
  assert.deepEqual(empty.bonds.flatMap(b=>b.names).sort(),clues.map(c=>c.who).sort())
  assert.equal(empty.partner,chronicle[id].partner)
  assert.equal(empty.bonds.some(b=>b.scene),false)
  assert.equal(empty.evidence,undefined)
  assert.equal(empty.options,undefined)
  assert.equal(empty.result,undefined)
  assert.equal(empty.letter,undefined)
  const two=clues.filter(v=>empty.bonds[0].names.includes(v.who)).map(v=>v.key)
  const partial={...all,heard:[...two,...two,id+'-8']}
  const half=supperQuest(id,partial)
  assert.ok(half.bonds[0].scene)
  assert.equal(half.bonds[1].scene,undefined)
  assert.equal(half.missing.length,2)
  assert.equal(decideSupper(id,0,partial),undefined)
  const inland={...all,visited:[]}
  assert.ok(supperQuest(id,inland).next.includes(landmarkEpisodes[id].name))
  assert.equal(decideSupper(id,1,inland),undefined)
  const ready=supperQuest(id,all)
  assert.ok(ready.evidence)
  assert.equal(new Set(ready.options).size,2)
  routes.add(ready.title)
 }
 assert.equal(routes.size,8)
})

test('a decision changes the bond, sends a response across a different pair and earns a joint letter only with the partner',()=>{
 for(const id of islands){
  const first={...all,choices:decideSupper(id,0,all)}
  const second={...all,choices:decideSupper(id,1,all)}
  const a=supperQuest(id,first),b=supperQuest(id,second)
  assert.notDeepEqual(a.result,b.result)
  assert.equal(a.options,undefined)
  assert.equal(a.letter,undefined)
  assert.equal(decideSupper(id,1,first),undefined)
  const others=islands.filter(key=>supperQuest(key,first).incoming)
  assert.equal(others.length,1)
  assert.ok(![id,a.partner].includes(others[0]))
  assert.notEqual(supperQuest(others[0],first).incoming,supperQuest(others[0],second).incoming)
  const together={...first,choices:decideSupper(a.partner,0,first)}
  assert.ok(supperQuest(id,together).letter)
  assert.equal(supperQuest(id,together).letter,supperQuest(a.partner,together).letter)
 }
 assert.deepEqual(all.choices,{})
})

test('the last bowl needs eight real decisions and a fresh homecoming, preserving both variants on reload',()=>{
 const choices=finish(0),other=finish(1)
 const full={...all,choices}
 assert.deepEqual(readChoices(JSON.stringify(choices)),choices)
 assert.equal(supperEnding(full).ready,true)
 assert.equal(supperEnding(full).scene,undefined)
 const short={...full,choices:{...choices,deep:undefined}}
 assert.equal(supperEnding(short).ready,false)
 assert.equal(decideSupper('home',1,short,true),undefined)
 assert.equal(decideSupper('home',0,full,false),undefined)
 assert.equal(decideSupper('home',0,full,true).home,0)
 const scene=decisions=>supperEnding({...all,choices:decisions}).scene
 const end=scene({...choices,home:0})
 assert.ok(end)
 assert.notDeepEqual(end,scene({...choices,home:1}))
 assert.equal(end.table.length,8)
 for(const [i,id] of islands.entries())assert.notEqual(end.table[i],scene({...choices,[id]:other[id],home:0}).table[i])
 assert.equal(supperEnding({...full,heard:heard.slice(1)}).ready,false)
 assert.equal(scene({...short.choices,home:1}),undefined)
 for(const invalid of ['{','null','[]','{"home":1,"extra":0,"ice":"0","lava":2}'])assert.deepEqual(readChoices(invalid),{})
 assert.equal(decideSupper('lava',2,all),undefined)
})

test('a named resident responds to each choice when spoken to again, never before the decision',()=>{
 for(const {id,clues} of notebooks){
  assert.equal(supperQuest(id,all).result?.reply,undefined)
  const [a,b]=[0,1].map(n=>supperQuest(id,{...all,choices:{[id]:n}}).result.reply)
  assert.ok(clues.includes(a.speaker)&&clues.includes(b.speaker))
  assert.notEqual(a.line,b.line)
 }
})
