import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {fauna,isFauna} from '../../src/render/wildlife/fauna.ts'
import {wildlife,wildlifeGeometry} from '../../src/render/wildlife/wildlife.ts'
import {life} from '../../src/render/quests/life.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('the motion exporter can resolve every part of a cloud hare and a sparrow',()=>{
 for(const species of ['구름토끼','참새']){
  const parts=new Set()
  wildlife(new Group(),species,0xfff6e7,(_,cut)=>{
   const geometry=wildlifeGeometry(cut)
   assert.ok(geometry.getAttribute('position').count>0,cut)
   parts.add(cut)
  })
  assert.ok(parts.has(species==='구름토끼'?'hare':'finch'))
 }
})

test('motion targets remain unique on islands with both rabbits and residents',()=>{
 for(const id of ids){
  const scene=new Scene()
  life(scene,id,0)
  const names=scene.children.map(m=>m.geometry.name)
  assert.equal(new Set(names).size,names.length,id)
  if(names.includes('primaryRight'))assert.ok(names.includes('wing'))
 }
})

test('subdivided wildlife meshes are closed, compact, outward-facing and shared',()=>{
 for(const kind of ['hare','rabbitCheeks','lop','paw','haunch','muzzle','finch','chick','primaryLeft','primaryRight','plume','bill']){
  assert.ok(isFauna(kind))
  const geo=fauna(kind)
  assert.equal(fauna(kind),geo)
  const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),indices=geo.index.array
  assert.ok(p.count>80&&p.count<256)
  assert.ok(new Set(Array.from({length:p.count},(_,i)=>p.getZ(i))).size>9)
  const edges=new Map(),a=new Vector3(),b=new Vector3(),c=new Vector3()
  let volume=0
  for(let j=0;j<indices.length;j+=3){
   a.fromBufferAttribute(p,indices[j]);b.fromBufferAttribute(p,indices[j+1]);c.fromBufferAttribute(p,indices[j+2])
   volume+=a.dot(b.cross(c))/6
   for(let k=0;k<3;k++){
    const u=indices[j+k],v=indices[j+(k+1)%3],edge=Math.min(u,v)*256+Math.max(u,v)
    edges.set(edge,(edges.get(edge)??0)+1)
   }
  }
  assert.ok(volume>1&&volume<6,kind+' winding')
  assert.ok([...edges.values()].every(count=>count===2))
  for(let j=0;j<p.count;j++)assert.ok(Math.abs(a.fromBufferAttribute(n,j).length()-1)<.001)
 }
 assert.ok(!isFauna('coat'))
})

test('the rabbit ear and bird wing poses use the curved atlas and respond at their joints',()=>{
 for(const [species,expected] of [['토끼',['hare','rabbitCheeks','lop','haunch','paw']],['참새',['finch','chick','primaryLeft','primaryRight','plume','bill']]]){
  const parts=new Map(),root=new Group()
  const animate=wildlife(root,species,0xfef3de,(joint,cut)=>parts.set(cut,joint))
  for(const key of expected)assert.ok(parts.has(key),key)
  const joint=parts.get(species==='토끼'?'lop':'primaryRight')
  animate(0)
  const initial=joint.quaternion.clone()
  animate(2.16)
  assert.ok(initial.angleTo(joint.quaternion)>.03)
 }
})
