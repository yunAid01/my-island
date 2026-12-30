import test from 'node:test'
import assert from 'node:assert/strict'
import {fourWorlds} from '../src/world/accounts/four-worlds.js'
import {selectMembers} from '../src/world/homes/house-lots.ts'
import {selectHomes} from '../src/world/homes/main-homes.ts'
import {allMailPosts,mailboxBlocked,selectMailPosts} from '../src/world/mail/mailbox.ts'
import {surveyedLegs} from '../src/world/residents/life/surveyed-legs.ts'

const enter=id=>{selectMembers(id);selectHomes();selectMailPosts()}
test('in every world the mailboxes stand in the way exactly where they are, and off the neighbours\' written-down ways',t=>{
 t.after(()=>enter())
 enter()
 const before=allMailPosts.map(p=>({...p})),seen=new Map(before.map(p=>[p.x+' '+p.z,p]))
 for(const id of Object.keys(fourWorlds)){
  enter(id)
  assert.equal(allMailPosts.length,fourWorlds[id].members.length)
  for(const p of allMailPosts){assert.ok(mailboxBlocked(p.x+.5,p.z,true),id+' '+p.owner);seen.set(p.x+' '+p.z,p)}
  for(const p of seen.values())if(!allMailPosts.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<1))assert.ok(!mailboxBlocked(p.x,p.z,true),id+' has no box there')
  for(const [name,way] of Object.entries(surveyedLegs))for(let i=1;i<way.length;i++){
   const [a,b]=way[i-1],[u,v]=way[i],n=Math.ceil(Math.hypot(u-a,v-b)/.2)
   for(let k=0;k<=n;k++)assert.ok(!mailboxBlocked(a+(u-a)*k/n,b+(v-b)*k/n,true),id+' '+name)
  }
 }
})
