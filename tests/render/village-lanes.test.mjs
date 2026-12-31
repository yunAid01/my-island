import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Matrix4,Raycaster} from 'three'
import {village} from '../../src/render/plaza/village.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'
import {gardenLane,homeLots} from '../../src/world/talk/community.ts'
import {allMailPosts} from '../../src/world/mail/mailbox.ts'
import {homeHeight} from '../../src/world/homes/home.ts'
import {plazaTree} from '../../src/world/land/walk.ts'

test('paving meets each terrace porch, both lanes and the tree without floating over their thresholds',()=>{
 const home=new Scene()
 village(home)
 home.scale.set(span,rise,span);home.updateMatrixWorld(true)
 const path=home.getObjectByName('garden-walk')
 assert.ok(path?.isMesh)
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
 for(const [x,z] of [...gardenLane(1),...gardenLane(-1),[0,plazaTree.z+2],[0,1.5]]){
  ray.ray.origin.set(x,2,z+.01)
  const hit=ray.intersectObject(path,false)[0]
  assert.ok(hit&&hit.point.y>.006&&hit.point.y<.035,x+' / '+z)
 }
 const stone=home.getObjectByName('garden-coping')
 assert.ok(stone?.isInstancedMesh&&stone.count>48)
 // Ankle height above the ground they stand on, graded harbour plots included.
 const at=new Matrix4(),foot=new Vector3()
 for(let i=0;i<stone.count;i++){
  stone.getMatrixAt(i,at);foot.setFromMatrixPosition(at.premultiply(stone.matrixWorld))
  const lift=foot.y-homeHeight(foot.x/span,foot.z/span)*rise
  assert.ok(lift>-.03&&lift<.12,`kerb leaves the ground at ${foot.x},${foot.z}: ${lift}`)
 }
 const blossoms=home.getObjectByName('porch-blooms')
 assert.ok(blossoms?.isInstancedMesh)
 const m=new Matrix4(),p=new Vector3(),porches=new Set()
 for(let i=0;i<blossoms.count;i++){
  blossoms.getMatrixAt(i,m)
  p.setFromMatrixPosition(m.premultiply(blossoms.matrixWorld))
  for(const post of allMailPosts)assert.ok(Math.hypot(p.x-post.x,p.z-post.z)>1.2)
  for(const [x,z] of homeLots)if(Math.abs(x-p.x)<2.9&&Math.abs(z+2.2-p.z)<1.2){
   assert.ok(Math.abs(x-p.x)>.82)
   porches.add(x)
  }
 }
 assert.equal(porches.size,3,'the three terraces by the harbour')
})


test('harbor market road stays above the actual terrain triangles through the graded approach',async()=>{
 const {PlaneGeometry,Mesh,MeshBasicMaterial}=await import('three')
 const home=new Scene(),terrain=new PlaneGeometry(52,52,284,284).rotateX(-Math.PI/2)
 const pos=terrain.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,homeHeight(pos.getX(i),pos.getZ(i)))
 const land=new Mesh(terrain,new MeshBasicMaterial())
 home.add(land);village(home);home.scale.set(span,rise,span);home.updateMatrixWorld(true)
 const path=home.getObjectByName('garden-walk'),ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
 for(let x=13;x<=19;x+=.25)for(const z of [61.62,62.5,63.38]){
  ray.ray.origin.set(x,2,z)
  const paving=ray.intersectObject(path,false)[0],ground=ray.intersectObject(land,false)[0]
  assert.ok(paving&&ground&&paving.point.y>ground.point.y+.008,`road clips terrain at ${x},${z}: ${paving?.point.y} / ${ground?.point.y}`)
 }
 terrain.dispose();land.material.dispose()
})
