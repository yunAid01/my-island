import test from 'node:test'
import assert from 'node:assert/strict'
import {cast,residentIds} from '../../../../src/world/residents/dialogue/living-cast.ts'
import {contextAt,contextualLine,contextualMeeting} from '../../../../src/world/residents/dialogue/context-talk.ts'
import {easterEggs,easterOffer} from '../../../../src/world/residents/dialogue/easter-catalog.ts'
import {detective,cases} from '../../../../src/world/residents/dialogue/detective.ts'
import {livingOpportunity} from '../../../../src/world/residents/life/living-plan.ts'
import {crossEncounter,crossRelationships} from '../../../../src/world/residents/life/cross-encounter.ts'
const moment=Date.parse('2026-12-29T01:00:00Z')
const weather=code=>({at:moment,code,temp:5,humidity:60,cloud:50,wind:2})
const c=contextAt(moment,weather(61),'sea','fish')
test('time, WMO weather, activity and stable seed across clients',()=>{
 assert.equal(c.hour,10);assert.equal(c.weather,'rain')
 assert.equal(contextAt(moment,weather(71)).weather,'snow')
 assert.equal(contextAt(moment,weather(85)).weather,'snow')
 assert.equal(contextAt(moment,null).weather,'unknown')
 assert.equal(contextAt(moment,weather(3)).weather,'cloud')
 for(const id of residentIds){
  assert.equal(contextualLine(id,c,'dkrc'),contextualLine(id,c,'dkrc'))
  assert.ok(new Set(Array.from({length:12},(_,i)=>contextualLine(id,c,'dkrc',i))).size>=3)
  assert.equal(easterEggs(id).length,5)
  assert.equal(new Set(easterEggs(id).map(e=>e.id)).size,5)
  assert.ok(easterOffer(id,c,'dkrc').line)
 }
 assert.equal(residentIds.length,18)
})
test('first introductions use only game identities, relationships remember an observed day',()=>{
 const first=contextualMeeting(['kang','beomjin'],c,0,'dkrc')
 assert.match(first[0].text,/안녕하세요/);assert.ok(first[0].text.includes(cast.kang[0]))
 const a=crossRelationships('dkrc')
 assert.equal(a.stage('kang','beomjin'),0);assert.ok(a.observe('kang','beomjin',c.day))
 assert.equal(a.observe('beomjin','kang',c.day),false)
 assert.equal(crossRelationships('dkrc',a.snapshot()).stage('kang','beomjin'),1)
 assert.equal(crossRelationships('healing',a.snapshot()).stage('kang','beomjin'),0)
})
test('cooperative clues can be found by distinct or one actor; validate world, resident and duplicate completions',()=>{
 for(const story of cases){
  const d=detective('dkrc')
  assert.equal(d.discover(-1,story.id,0,story.clues[0].resident),false)
  assert.equal(d.discover(0,story.id,0,'produce'),false)
  assert.equal(d.solve(0,story.id),undefined)
  story.clues.forEach((clue,i)=>assert.equal(d.discover(i,story.id,i,clue.resident),true))
  assert.equal(d.discover(1,story.id,0,story.clues[0].resident),false)
  assert.ok(d.solve(4,story.id));assert.equal(d.solve(1,story.id),undefined)
  assert.equal(detective('dkrc',d.snapshot()).progress(story.id).solved,true)
  assert.equal(detective('healing',d.snapshot()).progress(story.id).mask,0)
 }
 const malformed=detective('dkrc',{world:'dkrc',entries:[{id:'lost-fish',mask:1,solved:true}]})
 assert.equal(malformed.progress('lost-fish').mask,0)
})
test('weather bounded outing opportunities do not send sleeper or absent actors to unsafe events',()=>{
 const wet=livingOpportunity('dkrc',c,['kang','beomjin','toast'])
 assert.ok(['home','shop','rest','pet'].includes(wet.activity));assert.ok(wet.members.every(id=>['kang','beomjin','toast'].includes(id)))
 assert.deepEqual(wet,livingOpportunity('dkrc',c,['toast','beomjin','kang']))
 const night=livingOpportunity('dkrc',{...c,hour:3})
 assert.ok(['home','rest'].includes(night.activity))
 assert.equal(livingOpportunity('dkrc',c,[]),undefined)
})
test('cross group proximity never fabricates a meeting for moving, far, overlapping or other-level residents',()=>{
 const a={id:'kang',x:0,y:0,z:0,stationary:true},b={id:'beomjin',x:3,y:0,z:0,stationary:true}
 assert.ok(crossEncounter([a,b],'dkrc',c))
 for(const other of [{...b,x:8},{...b,x:1},{...b,y:2},{...b,stationary:false},{...b,id:'hyoseon'}])assert.equal(crossEncounter([a,other],'dkrc',c),undefined)
 assert.deepEqual(crossEncounter([a,b],'dkrc',c),crossEncounter([b,a],'dkrc',c))
})
