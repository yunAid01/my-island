import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {campfireState,campfireView,fireDuration,fireCooldown,startCampfire,fireWindow} from '../src/world/homestead/campfire-event.js'
import {localCampfirePilot} from '../server/campfire-pilot.mjs'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import {issueWorldSession} from '../server/world-membership.js'
const key=randomBytes(32).toString('hex')
Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_CAMPFIRE_PREVIEW:'1',ISLAND_WORLD_PILOT:'1',ISLAND_SAVE_PREVIEW_KEY:key,ISLAND_SAVE_KEY:randomBytes(32).toString('hex'),ISLAND_PASS:'synthetic-campfire-preview',ISLAND_GUEST_PASS:'synthetic-campfire-guest'})
const date=time=>Date.parse('2026-12-26T'+time+'+09:00')
test('manual start is Seoul 20:00–23:00 only; actual end plus 20 minutes; replay does not restart',()=>{
 const state=campfireState('kkuik')
 assert.equal(campfireView(state,date('19:59:59')).phase,'closed')
 assert.equal(startCampfire(state,0,1,date('19:59:59')).error,'closed')
 assert.deepEqual(fireWindow(date('20:00:00')),{open:date('20:00:00'),close:date('23:00:00')})
 const begin=date('20:00:00'),r=startCampfire(state,0,1,begin);assert.ok(r.ok)
 assert.equal(r.view.event.end,begin+fireDuration)
 const original=structuredClone(state)
 assert.equal(startCampfire(state,0,1,begin+4000).replayed,true);assert.deepEqual(state,original)
 assert.equal(startCampfire(state,1,1,begin+4000).error,'active')
 assert.equal(startCampfire(state,1,1,begin+fireDuration).error,'cooldown')
 assert.equal(startCampfire(state,1,1,begin+fireDuration+fireCooldown-1).error,'cooldown')
 assert.ok(startCampfire(state,1,1,begin+fireDuration+fireCooldown).ok)
 const late=campfireState('kkuik')
 assert.equal(startCampfire(late,0,1,date('22:59:30')).error,'closing')
 assert.equal(campfireView(late,date('22:59:30')).phase,'closing')
 const final=startCampfire(late,0,1,date('22:55:00'));assert.ok(final.ok)
 assert.equal(final.view.event.end,date('23:00:00'));assert.equal(final.view.event.cooldownUntil,date('23:20:00'))
 assert.equal(final.view.nextStart,date('20:00:00')+86400000)
 assert.equal(startCampfire(late,1,1,date('23:00:00')).error,'closed')
})
test('same world/server beat generates the same dialogue even after reconnect; other worlds have distinct casts',()=>{
 const begin=date('20:06:00'),worlds=['kkuik','gang-park-park-min','hyoseon-hyerin'],sets=[]
 for(const world of worlds){
  const state=campfireState(world);assert.ok(startCampfire(state,0,1,begin).ok)
  const reopened=JSON.parse(JSON.stringify(state)),seen=new Set(),members=new Set()
  for(let i=0;i<40;i++){
   const a=campfireView(state,begin+i*15000),b=campfireView(reopened,begin+i*15000)
   assert.deepEqual(a,b);seen.add(a.dialogue.text);members.add(a.dialogue.id)
  }
  assert.ok(seen.size>=15);assert.equal(members.size,world==='kkuik'?7:5)
  sets.push(members)
 }
 assert.ok([...sets[0]].every(id=>!sets[1].has(id)&&!sets[2].has(id)))
})
test('signed seats share one world event, CAS race starts once, replay/forgery and other worlds are isolated',()=>{
 let now=date('20:02:00'),far=false,stale=false,inject=false
 const headers=[issueProfile('0'),issueProfile('1'),issueVisitor('2'),issueVisitor('3')].map(t=>'Bearer '+t)
 const other='Bearer '+issueWorldSession(key,'preview','gang-park-park-min',0)
 const states=Object.fromEntries(['kkuik','gang-park-park-min'].map(world=>[world,{revision:0,state:campfireState(world)}]))
 const store={load:w=>structuredClone(states[w]),commit(w,r,s){if(states[w].revision!==r)return false
  if(inject){inject=false;const next=structuredClone(states[w].state);assert.ok(startCampfire(next,1,1,now).ok);states[w]={revision:r+1,state:next};return false}
  states[w]={revision:r+1,state:structuredClone(s)};return true}}
 const p=localCampfirePilot({store,secret:key,clock:()=>now,position:a=>({...a,region:'home',seed:0,mode:'field',at:now-(stale?5000:0),x:far?60:0,z:-20.2})})
 const c={op:'start',sequence:1}
 assert.equal(p.start('Bearer forged',c).error,'auth')
 assert.equal(p.start(headers[0],{...c,world:'kkuik'}).error,'invalid')
 far=true;assert.equal(p.start(headers[0],c).error,'position');far=false
 stale=true;assert.equal(p.start(headers[0],c).error,'position');stale=false
 inject=true;assert.equal(p.start(headers[0],c).error,'active')
 const first=p.read(headers[1]);assert.equal(first.revision,1);assert.equal(first.sequence,1)
 for(const h of headers)assert.deepEqual(p.read(h).view,first.view)
 assert.equal(p.start(headers[1],c).replayed,true);assert.equal(states.kkuik.revision,1)
 assert.equal(p.read(other).view.phase,'ready');assert.ok(p.start(other,c).ok)
 assert.notEqual(p.read(other).view.event.id,first.view.event.id)
 now+=fireDuration+fireCooldown;assert.ok(p.start(headers[2],c).ok)
 process.env.VERCEL_ENV='production'
 try{assert.equal(p.read(headers[0]).error,'auth');assert.equal(p.start(headers[0],c).error,'auth')}
 finally{process.env.VERCEL_ENV='preview'}
})
