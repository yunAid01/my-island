import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {supportingCommunity,supportLocal} from '../../src/render/people/supporting-community.ts'
import {cast} from '../../src/render/residents/newcomers/cast.ts'
import {newcomer} from '../../src/render/residents/newcomers/newcomer.ts'
import {crowdReady} from '../../src/render/residents/newcomers/arrive.ts'
import {newcomersDay} from '../../src/world/residents/newcomers/day.ts'
import {supportingOffer} from '../../src/render/people/supporting-offer.ts'
import {supportingRoster} from '../../src/world/talk/supporting-residents.ts'
import {talkReady} from '../../src/render/travel/travel-talk-now.ts'
const triangles=root=>{let n=0;root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});return n}
test('all 48 original Claude newcomer rigs have bounded real geometry',()=>{
 let max=0
 for(const island of ['lava','sky','ice','amazon','deep','desert','squirrel','moon']){
  for(let slot=0;slot<6;slot++){
   const model=new T.Group(),{release}=newcomer(model,cast[island][slot],slot+1),n=triangles(model)
   max=Math.max(max,n)
   assert.ok(n>0&&n<22000,island+' '+n)
   assert.equal(model.userData.folk,supportingRoster(island)[slot].name)
   release()
  }
 }
 console.log('support rig worst triangles='+max+'; visible 6 upper bound='+max*6)
})
test('actual roaming supporters are lazy and each can be approached, spoken to, and casual dialogue reached',async()=>{
 await talkReady();await crowdReady()
 const island='lava',seed=0,day=newcomersDay(island,seed),roster=supportingRoster(island)
 for(const [i,person] of roster.entries()){
  const root=new T.Group(),visit=supportingCommunity(root,island,seed),at=day.life(i,80)
  visit(0);assert.equal(root.children.length,0)
  const p={x:at.x,z:at.z}
  for(let k=0;k<25;k++)visit(79.52+k*.02,p)
  assert.equal(supportLocal?.slot,i);assert.equal(supportLocal.name,person.name)
  assert.ok(root.children.filter(o=>o.visible&&o.name!=='').length<=6)
  let scene=null
  const chat={start:s=>{scene=s}}
  const ask=()=>supportingOffer(island,seed,p,undefined,()=>[],chat,()=>{},()=>true,80)
  let offer=ask()
  // A chat already under way is overheard once, then the story is there.
  if(offer.overheard){assert.match(offer.label,/엿듣기/);offer.run();assert.ok(scene.lines.length>1);scene=null;offer=ask()}
  assert.ok(offer.label.includes(person.name))
  offer.run();assert.equal(scene.names[i+10],person.name)
  assert.deepEqual(scene.lines.map(l=>l.who),[i+10]);assert.equal(scene.lines[0].text,person.first)
  const action=scene.actions[0];scene=null;action.run();assert.ok(scene.lines.length>0)
  p.x+=5;scene=null;offer.run();assert.equal(scene,null)
  visit(90);assert.equal(root.children.filter(o=>o.visible&&o.userData.folk).length,0)
 }
})
