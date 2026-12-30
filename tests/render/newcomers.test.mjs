import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {cast} from '../../src/render/residents/newcomers/cast.ts'
import {newcomer} from '../../src/render/residents/newcomers/newcomer.ts'
import {inSight} from '../../src/render/residents/newcomers/sight.ts'
import {greeting,crewVoice} from '../../src/render/residents/newcomers/greeting.ts'
import {crowd} from '../../src/render/residents/newcomers/crowd.ts'
import {releaseRemote} from '../../src/render/atlas/atlas-resources.ts'
import {newcomersDay} from '../../src/world/residents/newcomers/day.ts'
import {settle} from '../../src/world/talk/community.ts'
import {ground} from '../../src/world/travel/journey.ts'

const isles=['lava','ice','desert','amazon','sky','deep','moon','squirrel']

test('ten people live on every travel island and no two share a name',()=>{
 const names=[]
 for(const id of isles){
  assert.equal(cast[id].length+settle(id,0).residents.length,10)
  names.push(...cast[id].map(p=>p.name),...settle(id,0).residents.map(r=>r.name))
 }
 assert.equal(new Set(names).size,80)
})

for(const id of isles)test(id+' newcomers stand on the ground, light enough to draw and no copies of each other',()=>{
 const looks=new Set()
 for(const person of cast[id]){
  const model=new T.Group(),{perform}=newcomer(model,person,1)
  for(let k=0;k<30;k++)perform(2+k*.04,0,0,0,0,false,0,()=>0,0)
  model.updateMatrixWorld(true)
  const size=new T.Box3().setFromObject(model);let meshes=0,faces=0
  model.traverse(o=>{if(o.isMesh){meshes++;faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}})
  assert.ok(Math.abs(size.min.y)<.12,person.name+' floats '+size.min.y)
  assert.ok(size.max.y>1.4&&size.max.y<3.4,person.name+' '+size.max.y)
  assert.ok(meshes<=14&&faces<24000,person.name+' '+meshes+' '+faces)
  looks.add(JSON.stringify([person.build,person.face]))
 }
 assert.equal(looks.size,6)
})

test('a phone draws the nearest three and nobody blinks at the edge',()=>{
 const phone={most:3,reach:17},shown=Array(6).fill(false)
 assert.deepEqual(inSight([5,30,3,9,11,16],shown,phone,true),[true,false,true,true,false,false])
 assert.deepEqual(inSight([5,30,3,12,10,16],shown,phone,true),[true,false,true,true,false,false])
 assert.deepEqual(inSight([5,30,3,14,10,16],shown,phone,true),[true,false,true,false,true,false])
 assert.ok(inSight([1,1,1,1,1,1],shown,phone,false).every(v=>!v))
 assert.ok(inSight([1,1,1,1,1,1],shown,{most:6,reach:28},false).every(v=>!v))
})

test('newcomers answer with their own numbers, never for the first four',()=>{
 assert.equal(crewVoice({members:[1,2],who:1,line:0,seconds:0,speaking:true}),undefined)
 assert.deepEqual(crewVoice({members:[11,12],who:12,line:0,seconds:0,speaking:true}).members,[1,2])
 const names=cast.lava.map(p=>p.name),started=[],chat={start:s=>started.push(s)}
 const pair={members:[0,1],cycle:3}
 assert.match(greeting('lava',0,names,pair)(chat,5,()=>{}).label,/엿듣기/)
 greeting('lava',0,names,pair)(chat,5,()=>{}).run()
 const next=greeting('lava',1,names,pair)(chat,6,()=>{})
 assert.match(next.label,/깜돌 · 이야기 나누기/);next.run()
 assert.equal(started[1].names[started[1].lines[0].who],'깜돌')
})

test('a crowd arrives one by one, stays on land and leaves nothing behind',()=>{
 const world=new T.Group(),step=crowd(world,'ice',0),day=newcomersDay('ice',0)
 let built=0,guest
 for(let k=0;k<400;k++){
  const t=30+k*.05,p=day.life(2,t),player=new T.Vector3(p.x+1.2,0,p.z+1.2)
  guest=step(t,false,undefined,player)
  const now=world.children.filter(c=>c.userData.folk)
  assert.ok(now.length-built<=1);built=now.length
  for(const m of now)if(m.visible)assert.ok(Math.abs(m.position.y-ground('ice',0,m.position.x,m.position.z))<.3)
 }
 assert.ok(built>=1&&guest?.local.greet&&cast.ice.some(p=>p.name===guest.local.name))
 let gone=0,all=0
 world.traverse(o=>{if(o.isMesh){all++;o.geometry.addEventListener('dispose',()=>gone++)}})
 releaseRemote(world);assert.equal(gone,all)
})

test('newcomers come with the later part of the game',async()=>{
 for(const file of ['talk/community.ts','talk/errands.ts','residents/newcomers/arrive.ts']){
  const text=await readFile(new URL('../../src/render/'+file,import.meta.url),'utf8')
  assert.doesNotMatch(text,/import \{[^}]*\} from '[^']*newcomers\/(crowd|cast|newcomer|greeting|kit)/,file)
 }
})
