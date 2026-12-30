import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {life} from '../../src/render/quests/life.ts'
import {habitat} from '../../src/world/land/biome.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('the field keeps at most six out of ten animals without moving habitat points',()=>{
 for(const id of ids){
  const root=new Scene(),before=habitat(id,0)
  life(root,id,0)
  const shown=root.userData.wildlifeCount
  const all=before.filter(p=>p.index===1||p.index===2||id==='deep'&&p.index===5).length
  assert.ok(shown>0&&shown<=Math.ceil(all*.6),id+' '+shown+'/'+all)
  assert.deepEqual(habitat(id,0),before)
 }
})
test('the hand-shaped petal cups and dotted caps share indexed, tinted batches',()=>{
 const root=new Scene()
 life(root,'home',0)
 for(const key of ['marigold','starcup','toadstool','bellcap']){
  const mesh=root.children.find(m=>m.geometry.name==='atelier-'+key)
  assert.ok(mesh?.isInstancedMesh&&mesh.count>=2,key)
  assert.ok(mesh.geometry.getAttribute('color').count>85)
  assert.ok(mesh.geometry.index.count<4600)
 }
})
