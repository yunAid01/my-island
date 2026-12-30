import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Matrix4,Vector3} from 'three'
import {life} from '../../src/render/quests/life.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'

test('the existing instanced rabbit and sparrow actually translate through their surroundings',()=>{
 const scene=new Scene(),tick=life(scene,'home',0),m=new Matrix4()
 const find=name=>scene.children.find(x=>x.geometry.name===name)
 const pos=mesh=>{mesh.getMatrixAt(0,m);const v=new Vector3().setFromMatrixPosition(m);return v.multiply(new Vector3(span,rise,span))}
 const hare=find('hare'),bird=find('finch'),batches=[...scene.children]
 const a=pos(hare),b=pos(bird)
 let hop=0,flight=0
 for(let i=1;i<=250;i++){
  tick(i*.12)
  const p=pos(hare),q=pos(bird)
  hop=Math.max(hop,Math.hypot(a.x-p.x,a.z-p.z))
  flight=Math.max(flight,Math.hypot(b.x-q.x,b.z-q.z))
 }
 assert.ok(hop>1.25&&flight>1.5)
 assert.ok(scene.children.every((mesh,i)=>mesh===batches[i]&&mesh.isInstancedMesh))
 tick(18.5);const first=pos(hare);tick(300.8);tick(18.5)
 assert.ok(first.distanceTo(pos(hare))<1e-9)
})
