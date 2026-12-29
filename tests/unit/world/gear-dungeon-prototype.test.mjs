import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {gearKinds,islandIds,tiers,gearSpec,gearAction,relicPreview,rodPreview} from '../../../src/world/gear-dungeon/gear.ts'
import {dungeon} from '../../../src/world/gear-dungeon/routes.ts'
import {createRun,runAction} from '../../../src/world/gear-dungeon/run.ts'
test('400 distinct island / item / tier preview IDs and varied unlock milestones, no legacy ID migration',()=>{
 const ids=[]
 for(const island of islandIds)for(const kind of gearKinds){
  const ranks=tiers.map(tier=>gearSpec({island,kind,tier}))
  a.equal(new Set(ranks.map(s=>s.requirement.milestone)).size,10)
  a(ranks.every(s=>s.requirement.resource<=4))
  ids.push(...ranks.map(s=>s.id))
 }
 a.equal(ids.length,400);a.equal(new Set(ids).size,400)
 a.equal(relicPreview('lava').legacyId,'lava');a.equal(rodPreview('basic').legacyId,'basic')
})
test('ownership, unique craft, original values, stale/cross-world and no empty milestones',()=>{
 const c={island:'moon',kind:'rod',tier:10},req=gearSpec(c).requirement
 const b={worldId:'one',owner:'a',revision:0,miles:350,resources:{moon:5},milestones:[req.milestone],owned:[],equipped:{}}
 const input={worldId:'one',actor:'a',revision:0}
 a.equal(gearAction(b,{...input,actor:'b'},c,'craft'),null)
 a.equal(gearAction(b,{...input,worldId:'two'},c,'craft'),null)
 a.equal(gearAction({...b,milestones:[]},input,c,'craft'),null)
 const crafted=gearAction(b,input,c,'craft')
 a.equal(b.miles,350);a.equal(crafted.miles,350-req.miles)
 a.equal(gearAction(crafted,input,c,'equip'),null)
 a.equal(gearAction(crafted,{...input,revision:1},c,'craft'),null)
 const equipped=gearAction(crafted,{...input,revision:1},c,'equip')
 a.equal(equipped.equipped.rod,gearSpec(c).id)
})
test('8 connected dungeon routes, each three puzzles and distinct actors/cues, no home dungeon',()=>{
 for(const id of islandIds){
  const d=dungeon(id),seen=new Set(['entry']),next=['entry']
  for(let i=0;i<next.length;i++)for(const n of d.nodes.find(n=>n.id===next[i]).neighbors)if(!seen.has(n)){seen.add(n);next.push(n)}
  a.equal(seen.size,8,id);a.equal(d.nodes.filter(n=>n.puzzle).length,3)
  a(d.cues.length>=3)
 }
 a.throws(()=>dungeon('home'))
})
test('2–5 shared puzzle gates, clear cue responses, single finish, safe retreat and solo variation',()=>{
 for(const id of islandIds){
  let run=createRun('world',id,['a','b','c','d','e'])
  const act=(actor,task)=>runAction(run,{worldId:'world',actor,revision:run.revision},task)
  const go=(actor,node)=>{const n=act(actor,{type:'go',node});a(n,id+' '+node);run=n}
  go('a','fork');go('a','sun');a.equal(act('a',{type:'go',node:'gate'}),null)
  run=act('a',{type:'solve'});a.equal(act('a',{type:'solve'}),null)
  go('b','fork');go('b','moon');run=act('b',{type:'solve'})
  const secretFrom=dungeon(id).nodes.find(n=>n.id==='secret').neighbors.find(n=>n==='sun'||n==='moon')
  go(secretFrom==='sun'?'a':'b','secret');run=act(secretFrom==='sun'?'a':'b',{type:'solve'})
  const actor=secretFrom==='sun'?'b':'a';go(actor,'gate');go(actor,'boss')
  a.equal(act(actor,{type:'go',node:'exit'}),null)
  for(const cue of dungeon(id).cues){a.equal(act(actor,{type:'response',response:cue.response==='wait'?'light':'wait'}),null);run=act(actor,{type:'response',response:cue.response})}
  go(actor,'exit');a(run.complete);a.equal(act(actor,{type:'retreat'}),null)
  let solo=createRun('world',id,['a'])
  const one=(task)=>{solo=runAction(solo,{worldId:'world',actor:'a',revision:solo.revision},task);a(solo)}
  one({type:'go',node:'fork'});one({type:'go',node:'sun'});one({type:'solve'});one({type:'retreat'})
  one({type:'go',node:'fork'});one({type:'go',node:'moon'});one({type:'solve'});one({type:'go',node:'gate'})
 }
})
