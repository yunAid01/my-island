import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3,Matrix4} from 'three'
import {parkClear} from '../../src/world/park/theme-park.ts'
import {parkParade} from '../../src/render/park/park-parade.ts'
import {parkGardens} from '../../src/render/park/park-gardens.ts'
test('four familiar hosts take different continuous walks and swing their legs in step',()=>{
 const scene=new Scene(),parade=parkParade(scene)
 const hosts=['chicken','toast','spoon','peace'].map(k=>scene.getObjectByName('stroll-'+k))
 const first=[],last=[]
 for(let n=0;n<3000;n++){
  parade(n/30)
  for(const [i,v] of hosts.entries()){
   assert.ok(v&&v.getObjectByName('botta-'+v.name.slice(7)))
   if(i===2&&Math.abs(v.position.z-2.91)<3)assert.ok(v.position.x>25)
   if(n===0)first.push(v.position.clone())
   if(last[i])assert.ok(v.position.distanceTo(last[i])<.21)
   last[i]=v.position.clone()
   assert.ok(parkClear(v.position.x,v.position.z),JSON.stringify([i,v.position]))
   if(n>100&&v.position.distanceTo(first[i])>1&&Math.abs(v.getObjectByName('stroll-leg').rotation.x)>.18)v.userData.stepped=true
   for(let j=0;j<i;j++)assert.ok(v.position.distanceTo(hosts[j].position)>1.4)
  }
 }
 assert.ok(hosts.every(v=>v.userData.stepped))
})
test('north palace, east fountain and west promenade mark the new walkable land',()=>{
 const scene=new Scene(),tick=parkGardens(scene)
 const get=k=>scene.getObjectByName('park-'+k)
 const castle=new Box3().setFromObject(get('palace'))
 assert.ok(castle.containsPoint(new Vector3(0,10,-25)))
 const fountain=new Box3().setFromObject(get('fountain'))
 assert.ok(fountain.containsPoint(new Vector3(26,1,-23)))
 const paths=new Box3().setFromObject(get('gardens')).union(new Box3().setFromObject(get('avenue-stones')))
 assert.ok(paths.min.x< -32&&paths.max.x>32&&paths.min.z< -31)
 const drops=get('mist')
 // The jets run on the park clock, forward or back.
 tick(.5)
 assert.equal(drops.material.uniforms.time.value,.5)
 tick(0)
 assert.equal(drops.material.uniforms.time.value,0)
})
test('the player can see through the entrance towers, castle and pavilion from the far side',async()=>{
 const {fairground}=await import('../../src/render/park/park-festival.ts')
 const scene=new Scene(),fair=fairground(scene)
 const get=k=>scene.getObjectByName('park-'+k)
 for(const [key,x,z] of [['palace',0,-31],['board-house',6,1.56],['guardhouse-east',4,13]]){
  fair.tick(0,1,{x,z})
  assert.equal(get(key).visible,false)
  fair.tick(0,1,{x:-22,z:11})
  assert.equal(get(key).visible,true)
 }
})

test('the horizon moves outside the tram clearance and water spans the entire approach',async()=>{
 const {parkHorizon}=await import('../../src/render/park/park-horizon.ts')
 const {fairground}=await import('../../src/render/park/park-festival.ts')
 const scene=new Scene(),fair=fairground(scene)
 for(let n=0;n<30;n++){
  fair.tick(n,0)
  scene.traverse(o=>{
   if(o.name==='park-airship')assert.ok(Math.abs(o.position.x)>=48||o.position.z< -47)
  })
 }
 assert.equal(typeof parkHorizon,'function')
 const get=k=>scene.getObjectByName('park-'+k)
 const lighthouse=get('lighthouse')
 assert.ok(lighthouse)
 assert.ok(get('sky').geometry.getAttribute('color'))
 fair.tick(0,0)
 const start=get('sailboat').position.clone()
 fair.tick(6,0)
 assert.ok(get('sailboat').position.distanceTo(start)>2)
})

test('flower drifts stay beside the outer paths and clear the central plaza',()=>{
 const scene=new Scene()
 parkGardens(scene)
 const batches=[0,1].map(i=>scene.getObjectByName('park-garden-carpet-'+i))
 assert.ok(batches.every(flower=>flower?.isInstancedMesh))
 assert.ok(batches.reduce((total,flower)=>total+flower.count,0)>120)
 for(const flower of batches)for(let i=0;i<flower.count;i++){
  const frame=new Matrix4()
  flower.getMatrixAt(i,frame)
  const {x,z}=new Vector3().setFromMatrixPosition(frame)
  assert.ok(Math.abs(x)>21||z< -20)
 }
})


test('park dialogue freezes only the talking host and gives mood-specific gestures',()=>{
 const scene=new Scene(),parade=parkParade(scene),actor=scene.getObjectByName('stroll-chicken')
 parade(1)
 const before=actor.position.clone(),other=parade.positions()[1].clone(),visitor={x:before.x+.4,z:before.z+2}
 const variations=[]
 for(const mood of ['greet','joke','laugh','surprised']){
  parade(2,visitor,0,mood,.3)
  assert.ok(actor.position.distanceTo(before)<.00001)
  assert.equal(actor.getObjectByName('park-toy-hammer').visible,false)
  const body=actor.children[0]
  variations.push([body.position.y,body.rotation.x,body.rotation.z].join(','))
 }
 assert.equal(new Set(variations).size,4)
 assert.ok(parade.positions()[1].distanceTo(other)>.01)
 parade(3,visitor,-1)
 assert.ok(actor.position.distanceTo(before)>.001)
})
test('both pairs can show harmless prank props and all hosts remain separate',()=>{
 const scene=new Scene(),parade=parkParade(scene),hosts=['chicken','toast','spoon','peace'].map(k=>scene.getObjectByName('stroll-'+k))
 const seen=new Set()
 for(let t=0;t<200;t+=.1){
  parade(t)
  hosts.forEach((h,i)=>{if(h.getObjectByName('park-toy-hammer').visible)seen.add(Math.floor(i/2))})
 }
 assert.deepEqual(seen,new Set([0,1]))
})
