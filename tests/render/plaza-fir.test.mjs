import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene,Vector3,Box3,PerspectiveCamera} from 'three'
import {span,rise,ground} from '../../src/world/journey.ts'
import {yardSpot} from '../../src/world/boksul-yard.ts'
import {plazaTree} from '../../src/world/walk.ts'
import {mapGuides} from '../../src/render/isle-map.ts'
import {plazaFir,frameFir} from '../../src/render/plaza-fir.ts'

test('a sculpted central fir towers above the plaza but the lower branches leave room to walk',()=>{
 const scene=new Scene()
 scene.scale.set(span,rise,span)
 const fir=plazaFir(scene)
 scene.updateMatrixWorld()
 const root=scene.getObjectByName('plaza-fir')
 const box=new Box3().setFromObject(root)
 assert.ok(box.max.y>16&&box.max.y<20)
 assert.ok(box.max.x-box.min.x>10)
 assert.ok(Math.abs((box.max.z+box.min.z)*.5-plazaTree.z)<.4)
 const trunk=new Box3().setFromObject(root.getObjectByName('fir-trunk'))
 assert.ok(trunk.max.x<.8&&trunk.min.x>-.8)
 assert.ok(new Box3().setFromObject(root.getObjectByName('fir-boughs')).min.y>2.75)
 assert.ok(root.getObjectByName('fir-bulbs').count>80)
 let calls=0
 root.traverse(o=>{if(o.isMesh||o.isPoints)calls++})
 assert.ok(calls<=12)
 const lens=new PerspectiveCamera(43,1,.1,360)
 lens.position.set(0,8,8);lens.lookAt(0,1,plazaTree.z)
 fir.frame(lens,new Vector3(0,0,plazaTree.z-2),1)
 assert.equal(root.getObjectByName('fir-boughs').material.userData.clearance.value,1)
 fir.frame(lens,new Vector3(48,0,11),5)
 assert.equal(root.getObjectByName('fir-boughs').material.userData.clearance.value,0)
})
test('plaza map walks to the open front of the tree',()=>{
 const tree=mapGuides('home',0).find(g=>g.key==='fir')
 assert.equal(tree.marker.z,plazaTree.z)
 assert.equal(ground('home',0,tree.goal.x,tree.goal.z),0)
 assert.ok(tree.goal.z>plazaTree.z+1.15&&tree.goal.z<plazaTree.z+3)
})
test('tree portrait fits the golden star, bough tips and the visitors on narrow and wide screens',()=>{
 for(const aspect of [.46,.56,.8,1.78,2.3]){
  const lens=new PerspectiveCamera(43,aspect,.1,360)
  const walker=new Vector3(0,0,plazaTree.z+2.1)
  frameFir(lens,walker,1)
  lens.updateMatrixWorld(true)
  for(const [x,y,z] of [[0,18,0],[0,0,2.1],[5.7,3.8,0],[-5.7,3.8,0]]){
   const p=new Vector3(x,y,plazaTree.z+z).project(lens)
   assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.91,JSON.stringify({aspect,p}))
  }
 }
})

test('fir remains visible when the harbor nursery is far from the central tree',()=>{
 const scene=new Scene(),fir=plazaFir(scene),root=scene.getObjectByName('plaza-fir')
 const lens=new PerspectiveCamera(43,1,.1,360),gate=new Vector3(yardSpot.x,0,yardSpot.z)
 lens.position.set(gate.x+6,15,gate.z+12);fir.frame(lens,gate,1)
 assert.equal(root.visible,true)
 lens.position.set(gate.x-15,10,gate.z);fir.frame(lens,gate,2)
 assert.equal(root.visible,true)
 lens.position.set(0,15,4);fir.frame(lens,new Vector3(0,0,plazaTree.z-2),3)
 assert.equal(root.visible,true)
 fir.frame(lens,undefined,4)
 assert.equal(root.visible,true)
})