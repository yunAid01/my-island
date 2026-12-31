import test from 'node:test'
import assert from 'node:assert/strict'
import {interior,boutique,tailorRail,atDoor,interiors,interiorKeys,entrance,interiorClear,nearestStand,stepInterior,shopRoom,shopName} from '../src/world/shops/shop-interiors.ts'
import {validRoomKey} from '../src/world/homes/indoor-presence.ts'
import {clothes} from '../src/world/wardrobe/player-clothes.ts'
import {vehicles} from '../src/world/vehicles/garage.ts'
import {craftOrder} from '../src/world/boats/watercraft.js'

// Walk the floor in small steps from the door, as a player would.
function visited(key){
 const start=entrance(key),step=.2,seen=new Map(),queue=[start]
 const id=p=>Math.round(p.x/step)+','+Math.round(p.z/step)
 seen.set(id(start),start)
 while(queue.length){
  const p=queue.pop()
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const q={x:p.x+dx,z:p.z+dz}
   if(seen.has(id(q))||!interiorClear(key,q.x,q.z))continue
   seen.set(id(q),q);queue.push(q)
  }
 }
 return [...seen.values()]
}
for(const key of interiorKeys)test(interiors[key].name+': everything on sale can be walked up to and used',()=>{
 const start=entrance(key),room=interior(key)
 assert.ok(interiorClear(key,start.x,start.z))
 assert.equal(nearestStand(key,start.x,start.z),undefined,'nothing on sale is triggered at the door')
 assert.ok(!atDoor(key,start.x,start.z),'coming in never offers the way out at once')
 const walked=visited(key),mat=walked.filter(p=>atDoor(key,p.x,p.z))
 assert.ok(mat.some(p=>p.z>=room.z-.3),'the mat is reached on foot')
 assert.ok(mat.every(p=>Math.abs(p.x)<1.1&&p.z>room.z-.8))
 const reached=new Set(walked.map(p=>nearestStand(key,p.x,p.z)?.id))
 for(const s of room.stands){
  if(s.label)assert.ok(reached.has(s.id),s.id+' can be used')
  // Standing square in front always means that very item.
  if(s.label&&interiorClear(key,s.x,s.z+s.d+.6))assert.equal(nearestStand(key,s.x,s.z+s.d+.6)?.id,s.id)
  assert.ok(Math.abs(s.x)+s.w<=room.x+1e-9&&Math.abs(s.z)+s.d<=room.z+1e-9,s.id+' stands inside the walls')
 }
 room.stands.forEach((a,i)=>room.stands.slice(i+1).forEach(b=>assert.ok(Math.abs(a.x-b.x)>=a.w+b.w-.011||Math.abs(a.z-b.z)>=a.d+b.d-.011,a.id+' overlaps '+b.id)))
 assert.equal(room.stands.some(s=>s.id==='keeper'),!!room.keeper)
 assert.ok(validRoomKey(shopRoom(key)));assert.equal(shopName(shopRoom(key)),room.name)
})
test('the rails and bays carry the whole range',()=>{
 const ids=key=>interiors[key].stands.map(s=>s.id)
 // The boutique dresses its mannequins for the season; the catalogue has the rest.
 const shown=['04','07','10','12'].map((month,season)=>{
  const room=boutique(Date.parse('2026-'+month+'-15T03:00Z')),designer=room.stands.slice(1,3).map(s=>Number(s.id)),dressed=room.stands.slice(3).map(s=>Number(s.id))
  assert.deepEqual(designer,[119,122]);assert.equal(room.stands.length,20)
  assert.deepEqual(dressed,tailorRail(season))
  assert.equal(new Set(dressed).size,17)
  assert.ok(dressed.every(i=>clothes[i].season===season))
  assert.equal(clothes[dressed.at(-1)].grade,4)
  assert.deepEqual(room.stands.filter((_,i)=>i!==1&&i!==2).map(({x,z})=>[x,z]),interiors.tailor.stands.map(({x,z})=>[x,z]))
  return dressed
 })
 assert.equal(new Set(shown.flat()).size,68)
 for(const id of Object.keys(vehicles))assert.ok(ids('garage').includes(id))
 for(const id of craftOrder)assert.ok(ids('boats').includes(id))
})
test('walking slides along a counter and never enters it',()=>{
 const s=interiors.cafe.stands.find(s=>s.id==='keeper')
 let p={x:0,z:0}
 for(let i=0;i<60;i++)p=stepInterior('cafe',p.x,p.z,.03,-.05)
 assert.ok(interiorClear('cafe',p.x,p.z));assert.ok(p.x>1);assert.ok(p.z>s.z+s.d)
 assert.equal(validRoomKey('shop:fishing'),false);assert.equal(validRoomKey('shop:bank'),false)
})
