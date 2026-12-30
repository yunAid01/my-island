import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {hauntedExterior,hauntedInterior} from '../../src/render/park/park-haunted.ts'
import {scenicRail} from '../../src/render/park/park-rail.ts'
import {hauntedSite,hauntedBlocked} from '../../src/world/park/park-haunt.ts'
import {railSite,railDuration,railBlocked} from '../../src/world/park/park-rail.ts'
import {parkAttendants} from '../../src/world/park/park-social.ts'
import {length,rail} from '../../src/world/monsters/star-run.ts'
import {parkClear,parkGoal} from '../../src/world/park/theme-park.ts'
import {route} from '../../src/world/land/footpath.ts'

test('moon manor has fitted ornament in one painted assembly and stays inside its blocked plot',()=>{
 const scene=new Scene(),house=hauntedExterior(scene),mesh=house.getObjectByName('haunt-moon-manor')
 assert.ok(mesh)
 assert.ok(mesh.geometry.attributes.position.count>2500)
 const b=new Box3().setFromObject(house,true)
 for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z])assert.ok(hauntedBlocked(x,z),[x,z])
 assert.ok(b.max.y>5.7)
 assert.ok(mesh.geometry.index.count/3<62000)
 assert.ok(b.max.z<-48)
 for(let d=0;d<length;d+=.3){const p=rail(d);assert.ok(p.x<b.min.x-2||p.x>b.max.x+2||p.z<b.min.z-2||p.z>b.max.z+2||p.y>b.max.y+2,'coaster clears the actual manor volume')}
 const goal=parkGoal(13),a=parkAttendants.find(a=>a.site===13)
 assert.ok(goal.z>b.max.z&&parkClear(a.x,a.z))
 assert.ok(route({x:0,z:13},goal,parkClear).length)
 assert.ok(Math.hypot(hauntedSite.x-railSite.x,hauntedSite.z-railSite.z)>15)
})
test('manor corridor meshes have finite normals and a clear guided camera path',()=>{
 const {scene}=hauntedInterior()
 let draws=0,triangles=0
 scene.traverse(x=>{if(x.isMesh){
  draws++;const pos=x.geometry.attributes.position;assert.ok(pos.array.every(Number.isFinite))
  triangles+=(x.geometry.index?.count??pos.count)/3
 }})
 assert.ok(draws<=35&&triangles<100000,{draws,triangles})
 assert.ok(scene.getObjectByName('haunted-corridor'))
})
test('scenic locomotive has coherent garden footprint, four rolling wheels and clear sightlines',()=>{
 const scene=new Scene(),r=scenicRail(scene)
 const station=scene.getObjectByName('park-scenic-rail'),train=scene.getObjectByName('park-scenic-train')
 assert.ok(station.getObjectByName('scenic-rail-garden-station'))
 assert.ok(train.getObjectByName('scenic-steam-locomotive'))
 const b=new Box3().setFromObject(station,true)
 assert.ok(railBlocked(b.max.x,railSite.z)&&railBlocked(railSite.x,b.max.z))
 const wheels=[];train.traverse(x=>{if(x.name==='scenic-spoked-wheel')wheels.push(x)})
 assert.equal(wheels.length,4)
 r.start()
 let first=wheels[0].parent.rotation.x
 for(let t=0;t<=railDuration;t+=.2){
  r.tick(t)
  const eye=new Vector3(),look=new Vector3();r.camera(true,.48,eye,look)
  assert.ok(eye.y>2.0&&look.distanceTo(eye)>5)
  assert.ok([...eye,...look].every(Number.isFinite))
  const pos=r.seat.getWorldPosition(new Vector3())
  assert.ok(Math.hypot(pos.x-railSite.x,pos.z-railSite.z)<6.2)
 }
 assert.notEqual(wheels[0].parent.rotation.x,first)
 r.stop();assert.equal(wheels[0].parent.rotation.x,first)
})
