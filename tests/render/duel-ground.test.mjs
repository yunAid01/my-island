import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {duelGround} from '../../src/render/monsters/duel-ground.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('eight themed arenas have a clear 20 m floor, open southern sightline and distinct crests',()=>{
 const crests=new Set()
 for(const id of ids.slice(1)){
  const parent=new T.Group()
  const release=duelGround(parent,id)
  const floor=parent.getObjectByName('duel-floor'),stands=parent.getObjectByName('duel-stands')
  parent.updateMatrixWorld()
  let north=0
  for(const m of [floor,stands]){
   const g=m.geometry,p=g.getAttribute('position')
   assert.ok(p.array.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite))
   assert.equal(p.count,g.attributes.color.count)
   assert.ok(p.count<85000)
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(Math.hypot(x,z)<20)assert.ok(y<=.075,id+' '+m.name)
    if(z>12)assert.ok(y<1.15)
    if(z< -20&&y>4)north++
   }
  }
  assert.ok(north>50)
  const p=floor.geometry.attributes.position,crest=[]
  for(let i=0;i<p.count;i++){
   if(p.getY(i)>0&&Math.hypot(p.getX(i),p.getZ(i))<4.5)crest.push([p.getX(i),p.getZ(i)])
  }
  assert.ok(crest.length>24)
  crests.add(JSON.stringify(crest))
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  for(const r of [.16,4,6.1,12.05,17.48,19.99])for(let n=0;n<31;n++){
   ray.ray.origin.set(Math.cos(n)*r,10,Math.sin(n)*r)
   const hits=ray.intersectObject(floor)
   assert.ok(hits.length&&Math.abs(hits[0].point.y)<.075)
  }
  release()
 }
 assert.equal(crests.size,8)
})
test('disposal is idempotent and leaves other dungeon actors untouched',()=>{
 const parent=new T.Group(),other=new T.Mesh()
 parent.add(other)
 let released=0
 const release=duelGround(parent,'moon')
 parent.traverse(m=>{
  if(!m.isMesh)return
  for(const resource of [m.geometry,m.material])resource.addEventListener('dispose',()=>released+=m===other?100:1)
 })
 release();release()
 assert.deepEqual(parent.children,[other]);assert.equal(released,4)
})
