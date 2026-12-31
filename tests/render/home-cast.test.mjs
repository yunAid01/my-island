import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Scene,Vector3} from 'three'
import {walkingHosts} from '../../src/render/residents/botta/botta.ts'
import {animalFigure} from '../../src/render/people/animal-crew.ts'
import {siruModel} from '../../src/render/residents/visual/siru.ts'
import {cloth,hairFinish} from '../../src/render/people/folk-materials.ts'
import {drawnLook} from '../../src/render/avatar/drawn.ts'
import {drawnAvatars} from '../../src/world/wardrobe/avatar.ts'
import {petModel} from '../../src/render/pets/pet-model.ts'
import {islandFolk} from '../../src/render/people/island-folk.ts'
import {heroModel} from '../../src/render/residents/couple/couple.ts'

test('off-duty owners keep the hand attachment at their visible palm',()=>{
 for(const id of ['jiwon','yejin']){
  const rig=heroModel(new Scene(),id)
  rig.animate(2.1,1,true,true)
  rig.root.updateMatrixWorld(true)
  for(const hand of [rig.rightHand,rig.leftHand]){
   const palm=hand.parent.children.find(o=>o.geometry?.name.startsWith('player-hand-'))
   const m=new Matrix4()
   palm.getMatrixAt(0,m)
   const centre=new Vector3().setFromMatrixPosition(m).applyMatrix4(palm.matrixWorld)
   assert.ok(centre.distanceTo(hand.getWorldPosition(new Vector3()))<1e-6)
  }
 }
})

test('all four visiting hosts share the home portrait bounds beneath their own hairstyles',()=>{
 for(const {body} of walkingHosts(new Scene())){
  const face=body.children.find(o=>o.name.startsWith('botta-'))
  face.geometry.computeBoundingBox()
  const size=face.geometry.boundingBox.getSize(new Vector3()).multiply(face.scale)
  assert.ok(size.distanceTo(new Vector3(1.48,1.159,1.251))<.002)
  assert.equal(face.position.y,1.39)
  assert.equal(body.children.filter(o=>o.isMesh).length,2)
 }
})
test('the mascot, shopkeepers and visitors share the grain shader only on soft surfaces',()=>{
 const dog=siruModel(new Scene()),shop=animalFigure(new Scene(),'raccoon')
 for(const [m,kind] of [[dog.root.getObjectByName('siru-belly').material,'fur'],
  [dog.root.getObjectByName('floral-quilt').material,'cloth'],[shop.arms[0].children[0].material,'fur'],
  [cloth,'cloth|plush-cloth'],[hairFinish,'hair|plush-locks']]){
  assert.equal(m.customProgramCacheKey(),'island-grain-'+kind)
 }
 assert.notEqual(shop.eyes.children[0].material.customProgramCacheKey(),'island-grain-fur')
})
test('every alternate drawn avatar uses the same neutral face scale in the player rig',()=>{
 for(const id of drawnAvatars){
  const {head}=drawnLook(id),skull=head.children[0],face=skull.children.find(o=>o.name.endsWith('-face'))
  face.geometry.computeBoundingBox()
  const size=face.geometry.boundingBox.getSize(new Vector3()).multiply(skull.scale).multiply(head.scale)
  assert.ok(size.distanceTo(new Vector3(1.48,1.159,1.251))<.002,id)
  assert.equal(skull.position.y,0)
 }
})

test('companion paws reach below the sleeve but stay above the floor in the standing pose',()=>{
 for(const id of ['boksul','park','tiger','curl','wawa','dragon','siru']){
  const {root}=id==='siru'?siruModel(new Scene()):petModel(new Scene(),id)
  root.updateMatrixWorld(true)
  for(const side of ['left','right']){
   const arm=id==='siru'?root.getObjectsByProperty('name','siru-sleeve')[side==='left'?0:1].parent:
    root.getObjectByName(id==='dragon'?'front-'+side:side+'-arm')
   const bounds=new Box3().setFromObject(arm,true),reach=arm.getWorldPosition(new Vector3()).y-bounds.min.y
   assert.ok(reach>(id==='siru'?.352:id==='dragon'?.249:.266)*root.scale.y,id+' '+reach)
   assert.ok(bounds.min.y>0,id)
  }
 }
})

test('the side locks on both Amazon haircuts join the fringe across the temple',()=>{
 for(const index of [0,3]){
  const root=new Scene()
  islandFolk(root,'amazon',index)
  const p=root.getObjectByName('folk-hair').geometry.attributes.position
  for(const side of [-1,1]){
   let locks=0
   for(let i=0;i<p.count;i++)if(p.getX(i)*side>.62&&p.getZ(i)>.19&&p.getY(i)>.16&&p.getY(i)<.29)locks++
   assert.ok(locks>=3,'lock at temple on '+index+' side '+side)
  }
 }
})
