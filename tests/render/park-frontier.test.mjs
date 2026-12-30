import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Box3} from 'three'
import {parkFrontier} from '../../src/render/park/park-frontier.ts'
import {landmarks} from '../../src/world/park/theme-park.ts'

test('each new ride has a distinct motion, four separate anchors, and reproducible party time',()=>{
 const scene=new Scene(),park=parkFrontier(scene)
 let draws=0
 scene.traverse(o=>{if(o.isMesh)draws++})
 assert.ok(draws<=24)
 for(const {site,kind,x,z,radius} of landmarks){
  const ride=park.get(site)
  const sample=t=>{
   park.tick(88,site,t)
   return ride.seats.map(g=>g.getWorldPosition(new Vector3()))
  }
  const start=sample(0)
  assert.equal(start.length,4)
  let range=new Box3(),widest=0
  for(let n=0;n<=160;n++){
   const seats=sample(n*.1)
   range.expandByPoint(seats[0])
   seats.forEach((a,i)=>{
    const r=Math.hypot(a.x-x,a.z-z)
    assert.ok(r<radius&&a.y>.12)
    widest=Math.max(widest,r)
    for(const b of seats.slice(i+1))assert.ok(a.distanceTo(b)>1.2)
   })
  }
  const span=range.getSize(new Vector3())
  if(kind==='tower')assert.ok(span.y>14)
  if(kind==='cups')assert.ok(span.x>6&&span.y<.2)
  if(kind==='swing')assert.ok(span.x>11&&span.y>1&&widest>6)
  assert.deepEqual(sample(0),start)
  park.tick(91,-1,0,{x,z:z-radius-.1})
  assert.equal(ride.root.visible,false)
  park.tick(91,-1,0,{x,z:z+radius+1})
  assert.equal(ride.root.visible,true)
 }
})
