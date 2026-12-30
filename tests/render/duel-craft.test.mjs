import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {duelGround} from '../../src/render/monsters/duel-ground.ts'

test('the eight fighting lanes and skylines have distinct relief, even with all colour removed',()=>{
 const lanes=new Set(),skylines=new Set()
 for(const id of ids.slice(1)){
  const root=new Group(),release=duelGround(root,id)
  const lane=[],sky=[]
  for(const mesh of root.children){
   const p=mesh.geometry.getAttribute('position')
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=Math.hypot(x,z)
    if(r<20)assert.ok(y<=.06,'keep the range and enemy indicators visible')
    if(z>12)assert.ok(y<1.15,'clear view from the south')
    if(r>7.95&&r<15.5&&y>.003)lane.push(x,z)
    if(r>25&&z< -7&&y>4)sky.push(x,y,z)
   }
  }
  assert.ok(lane.length>150&&sky.length>550,id)
  lanes.add(JSON.stringify(lane.slice(-150)))
  skylines.add(JSON.stringify(sky.slice(-350)))
  release()
 }
 assert.equal(lanes.size,8)
 assert.equal(skylines.size,8)
})

test('stone, timber and ice patterns cover their arena without leaking GPU resources',()=>{
 const textures=new Set()
 for(const id of ids.slice(1)){
  const root=new Group(),release=duelGround(root,id)
  const floor=root.getObjectByName('duel-floor'),stamp=floor.material.map
  assert.equal(root.children.length,2)
  assert.ok(stamp?.isDataTexture&&stamp.image.width>=128)
  assert.ok(floor.geometry.attributes.uv.array.every(Number.isFinite))
  assert.equal(floor.geometry.attributes.uv.count,floor.geometry.attributes.position.count)
  const data=stamp.image.data
  const pixels=Array.from({length:128},(_,i)=>data[i*68])
  assert.ok(Math.max(...pixels)-Math.min(...pixels)>7)
  textures.add(pixels.join())
  let disposed=0
  stamp.addEventListener('dispose',()=>disposed++)
  release();release()
  assert.equal(disposed,1)
 }
 assert.equal(textures.size,8)
})
