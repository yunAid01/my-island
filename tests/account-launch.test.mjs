import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {initialAccountProfile,joinAccountProfile} from '../server/account-profile-fields.js'
import {launchPlan,sealLaunch,recoverLaunch} from '../tools/pilots/account-launch/plan.mjs'
import {exampleSource} from '../tools/pilots/account-launch/example.mjs'

const ids=Array.from({length:9},()=>randomUUID())
const source=()=>exampleSource(ids)
test('one balance per approved identity, four independent world starts and no inherited progress',()=>{
 const input=source(),before=structuredClone(input),{people,homes}=launchPlan(input)
 assert.deepEqual(input,before)
 assert.equal(people.length,9)
 assert.deepEqual(people.map(p=>p.id),ids)
 assert.deepEqual(people.map(p=>homes.filter(h=>h.id===p.id).length),[4,4,1,1,1,1,1,1,1])
 assert.equal(people.reduce((total,p)=>total+p.assets.home.miles,0),18000)
 assert.deepEqual(['dkrc','janghowon','healing','boksul'].map(w=>homes.filter(h=>h.world===w).length),[5,4,4,2])
 for(const {id,world,seat,estate} of homes){
  const i=ids.indexOf(id),old=input[i].profile,p=people[i],slot=seat%2
  const expected=initialAccountProfile(slot)
  expected.home.miles=2000
  for(const k of ['wardrobe','petOutfits','boksul'])if(k in old)expected[k]=old[k]
  expected.home.petRack=old.home.petRack
  assert.deepEqual(p.character,input[i].character)
  assert.deepEqual(joinAccountProfile(p.assets,estate,slot),expected,world)
 }
 people[0].assets.home.petRack.owned.push(11)
 homes[0].estate.home.plots[0].dug=true
 assert.deepEqual(input,before)
 assert.ok(homes.slice(1).every(h=>!h.estate.home.plots[0].dug))
 assert.equal(initialAccountProfile(0).home.miles,130)
})
test('missing or ambiguous ownership, unreviewed characters and invalid cosmetic inventories stop the batch',()=>{
 for(const damage of [a=>a.pop(),a=>a.push(a[0]),a=>a[1].id=a[0].id,a=>a[4].member=a[2].member,
  a=>a[0].revision=0,a=>a[0].id='unknown',a=>a[0].reviewed=false,a=>a[1].seat=3,a=>a[2].profile.role=1,
  a=>a[2].profile.boksul='sheep',a=>delete a[1].character,a=>a[1].character.avatar='unknown',
  a=>a[0].character.hair='invalid',a=>a[0].profile.wardrobe.wearing=98,a=>a[2].profile.home.petRack.owned=[]]){
  const input=source();damage(input)
  assert.throws(()=>launchPlan(input))
 }
})
test('encrypted recovery returns the full pre-launch source, including discarded progress, only for the pinned destination',()=>{
 const input=source(),key=randomBytes(32),target='a'.repeat(64)
 const receipt=sealLaunch(input,target,key)
 const restored=recoverLaunch(receipt,target,key)
 assert.deepEqual(restored,input)
 assert.ok(restored[0].profile.quests.length&&restored[0].profile.home.shares.held[0])
 assert.throws(()=>recoverLaunch(receipt,'b'.repeat(64),key))
 assert.throws(()=>recoverLaunch(receipt,target,randomBytes(32)))
 assert.throws(()=>recoverLaunch({...receipt,ciphertext:'AAAA'+receipt.ciphertext.slice(8)},target,key))
 assert.throws(()=>recoverLaunch({...receipt,source:'b'.repeat(64)},target,key))
})
