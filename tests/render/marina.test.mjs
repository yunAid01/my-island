import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Group} from 'three'
import {fleet} from '../../src/render/shops/fleet.ts'
import {berths,draft,tideLine,heave} from '../../src/world/harbor/marina.ts'
import {pier,setDepartureRail} from '../../src/render/sea/pier.ts'
import {dock} from '../../src/render/sea/dock/index.ts'
import {ids} from '../../src/world/land/terrain.ts'
import {span,rise,harbor} from '../../src/world/harbor/harbor.ts'
import {ground} from '../../src/world/travel/journey.ts'

test('eight full-size rides sit on separate berths and the same objects sail and return',()=>{
 const home=new Scene(),scene=new Scene()
 home.scale.set(span,rise,span)
 scene.add(home)
 const boats=fleet(home,scene)
 boats.show(true)
 const boxes=[]
 const port=harbor('home',0)
 assert.deepEqual(new Set(berths.map(b=>b.id)),new Set(ids.slice(1)))
 for(const b of berths){
  const ride=boats.get(b.id)
  const bounds=new Box3().setFromObject(ride.root,true)
  // Compare draft in level water. Clearance below uses the actual rolled geometry.
  const roll=ride.root.rotation.x
  ride.root.rotation.x=0
  ride.root.updateWorldMatrix(true,true)
  const level=new Box3().setFromObject(ride.root,true)
  ride.root.rotation.x=roll
  const keel=b.id==='moon'?port.y:tideLine+heave(b.x,b.z,0)+(draft(b.id)?-draft(b.id):.24)
  assert.ok(Math.abs(level.min.y-keel)<.02,b.id+' keel '+level.min.y+' '+keel)
  assert.ok(bounds.min.x>1.8||bounds.max.x< -1.8,b.id)
  assert.ok(boxes.every(box=>!bounds.intersectsBox(box)),b.id+' clearance')
  boxes.push(bounds)
  assert.equal(ground('home',0,b.x,b.z),null)
  assert.equal(ground('home',0,0,b.z),port.y)
  boats.release(b.id)
  assert.equal(ride.root.parent,scene)
  boats.park(b.id)
  assert.equal(boats.get(b.id).root,ride.root)
  assert.ok(home.getObjectById(ride.root.id))
 }
})
test('each harbour has its own structure and stays clear at the landing',()=>{
 const sizes=new Set()
 for(const id of ids){
  const root=new Group()
  pier(root,id,0,dock)
  const p=harbor(id,0),made=root.getObjectByName('dock-'+id)
  if(id==='home')assert.equal(made,undefined)
  else{
   const xyz=made.geometry.attributes.position,count=made.geometry.index.count/3
   sizes.add(count);assert.ok(count<21_000,id+' '+count)
   // Nothing stands where people walk or step ashore.
   for(let i=0;i<xyz.count;i++)if(Math.abs(xyz.getX(i))<1.2&&xyz.getZ(i)>0)assert.ok(xyz.getY(i)<.08,id+' blocks the way')
  }
  for(const s of [-1,1])assert.equal(ground(id,0,p.x+s*.94,p.end-1.34),p.y)
 }
 assert.equal(sizes.size,8)
})

test('only the lunar express uses the crossing at the end of the home pier',()=>{
 const port=new Group()
 pier(port,'home',0)
 const crossing=port.getObjectByName('departure-rail')
 assert.equal(crossing.visible,false)
 for(const id of ['moon',...ids.slice(1),undefined]){
  setDepartureRail(port,id)
  assert.equal(crossing.visible,id==='moon')
  let rails=0
  port.traverseVisible(o=>{if(o.name==='moon-rails')rails++})
  assert.equal(rails,id==='moon'?2:1)
 }
})
