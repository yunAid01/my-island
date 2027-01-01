import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {firstSlots,slotCount,wildMonster} from '../../src/world/monsters/roster.ts'
import {likelySpots,livesOn,roamingSpot,stay} from '../../src/world/monsters/roaming.js'
import {spotRows} from '../../src/world/monsters/roaming-spots.js'
import {fieldRig,braceMonster} from '../../src/render/monsters/monster.ts'
import {newcomersReady} from '../../src/render/monsters/late-rigs.ts'
await newcomersReady()

test('every island has eight new kinds that keep their feet on the ground, share their shapes and stay light',()=>{
 const shapes=new Set(),names=new Set()
 for(const id of ids.slice(1))for(let slot=firstSlots;slot<firstSlots+8;slot++){
  const rank=wildMonster(id,slot),root=new Group(),twin=new Group(),pose=fieldRig(root,id,rank);root.position.y=pose(0,.3);fieldRig(twin,id,rank)(0,0)
  const torso=root.getObjectByName('torso');shapes.add(torso.geometry.uuid);names.add(rank.name)
  assert.equal(torso.geometry,twin.getObjectByName('torso').geometry)
  let tri=0,calls=0;root.traverse(m=>{if(m.isMesh){calls++;tri+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3}})
  assert.ok(tri<12600&&calls<=16,rank.name+' '+tri+' '+calls)
  for(let i=0;i<48;i++){
   if(i===8)braceMonster(root)
   root.position.y=pose(i/24,.3+i/33);const box=new Box3().setFromObject(root,true)
   assert.ok(box.max.y<3.65,rank.name+' '+box.max.y)
   assert.ok(rank.variant===1?box.min.y>.035:Math.abs(box.min.y)<.012,rank.name+' '+box.min.y)
  }
 }
 assert.equal(shapes.size,64);assert.equal(names.size,64)
})
test('monsters stand somewhere else after a while and after every defeat, always on open ground',()=>{
 for(const id of ids.slice(1))for(let slot=0;slot<slotCount;slot++){
  assert.equal(spotRows[id][slot].length%3,0)
  for(let i=0;i<spotRows[id][slot].length;i+=3){const x=spotRows[id][slot][i]/10,z=spotRows[id][slot][i+1]/10;assert.notEqual(walkingGround(id,0,x,z),null,`${id} ${slot} ${x} ${z}: run tools/monsters/roaming-spots.mjs`)}
  const seen=new Set(),t=1.8e9;let last
  for(let k=0;k<12;k++){const p=roamingSpot(id,slot,0,t+k*stay);assert.notDeepEqual(p,last);last=p;seen.add(p.x+'/'+p.z)}
  assert.ok(seen.size>=3,id+slot)
  const lives=new Set();for(let g=0;g<12;g++){const p=roamingSpot(id,slot,g,t);lives.add(p.x+'/'+p.z)}
  assert.ok(lives.size>=3)
  // Two machines whose clocks differ a little agree on where a strike may count.
  for(const d of [-8,0,8])assert.ok(likelySpots(id,slot,2,t+d).some(p=>{const q=roamingSpot(id,slot,2,t);return p.x===q.x&&p.z===q.z}))
 }
})
test('a beaten monster comes back in sight of its hunter but never at their feet, and not always at one place',()=>{
 let fit=0,all=0
 for(const id of ids.slice(1)){
  const t=1798800000
  for(let slot=0;slot<slotCount;slot++){
   const from=roamingSpot(id,slot,3,t),seen=new Set()
   for(const r of [0,.5,.999]){const k=livesOn(id,slot,3,t+8,from,()=>r),p=roamingSpot(id,slot,3+k,t+8),far=Math.hypot(p.x-from.x,p.z-from.z);assert.ok(k>=1&&far>=7||k===1,id+slot+' '+far);seen.add(k);all++;if(far<=18)fit++}
  }
 }
 assert.ok(fit/all>.9,'in sight '+(fit/all).toFixed(2))
})
