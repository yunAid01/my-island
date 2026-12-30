import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {batch} from '../../../src/render/pets/toys.ts'
import {cottageFurniture} from '../../../src/render/residents/home/cottage-furniture.ts'

const pieces={bed:[2.35,3.1],sofa:[2.85,1.3],tea:[1.6,1.1],plant:[1.05,1.05],shelf:[1.65,.85]}
const tags={kang:'road-trip','park-pup':'study',min:'vanity',hyoseon:'ocean',hyerin:'siru'}

test('cottage furniture stays inside the walking footprint, rests on the floor and receives a contact shadow',()=>{
 for(const id of Object.keys(tags))for(const [kind,[w,d]] of Object.entries(pieces)){
  const root=new Group()
  cottageFurniture(root,id,kind)
  const box=new Box3().setFromObject(root,true),size=box.getSize(new Vector3())
  const label=id+' '+kind+' '+JSON.stringify(box)
  assert.ok(box.min.y>=-.001&&box.min.y<.01,label)
  assert.ok(box.min.x>=-w/2-.001&&box.max.x<=w/2+.001,label)
  assert.ok(box.min.z>=-d/2-.001&&box.max.z<=d/2+.001,label)
  assert.ok(size.x>=w*.75&&size.z>=d*.75&&size.y>.55,label)
  assert.ok(root.getObjectByName('contact-shadow'),label)
 }
})
test('each shelf tells its own story and a complete room shares materials and geometry',()=>{
 const silhouettes=new Set()
 for(const [id,tag] of Object.entries(tags)){
  const room=new Group()
  for(const kind of Object.keys(pieces))cottageFurniture(room,id,kind)
  const prop=room.getObjectByName(tag)
  assert.ok(prop,id)
  silhouettes.add(new Box3().setFromObject(prop,true).getSize(new Vector3()).toArray().map(n=>n.toFixed(2)).join(','))
  const count=[]
  room.traverse(o=>{if(o.isMesh)count.push(o)})
  batch(room)
  assert.ok(room.children.length<50,id+' '+room.children.length)
  assert.equal(room.children.reduce((n,o)=>n+o.count,0),count.length)
 }
 assert.equal(silhouettes.size,5)
})
