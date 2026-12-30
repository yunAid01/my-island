import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {openSewingRoom,petModel,shopSet} from '../../src/render/pets/pet-model.ts'
import {sewPetSuit} from '../../src/render/pets/pet-sewing.ts'
import {petSparkles} from '../../src/render/pets/pet-sparkle.ts'
import {petClothes} from '../../src/world/pets/pet-clothes.ts'
import {kit} from '../../src/render/wardrobe/season-cuts.ts'
import {motifs} from '../../src/render/wardrobe/season-motifs.ts'
import {cutting} from '../../src/world/wardrobe/season-clothes.ts'
const find=(m,name)=>{const all=[];m.root.traverse(o=>{if(o.name===name)all.push(o)});return all}
const early=petModel(new Scene(),'tiger')
test('a pet asked to dress before the sewing room opens is dressed once it does',()=>{
 early.dress('shop-3');assert.equal(find(early,'pet-coat').length,0);assert.equal(shopSet(3),undefined)
 openSewingRoom(sewPetSuit,n=>({name:petClothes[n].name,picture:()=>undefined}))
 assert.equal(find(early,'pet-coat').length,1);assert.equal(shopSet(3).name,petClothes[3].name)
})
test('every pattern uses stitches that exist',()=>{
 for(const o of petClothes.filter(Boolean)){const {hat,coat}=cutting(o)
  assert.ok(kit.hats.includes(hat[0].op)&&kit.bodies.includes(coat[0].op),o.name)
  for(const s of hat.slice(1))assert.ok(kit.hatOps.includes(s.op)&&(!s.motif||motifs.includes(s.motif)),o.name+' '+s.op)
  for(const s of coat.slice(1))assert.ok(kit.coatOps.includes(s.op)&&(!s.motif||motifs.includes(s.motif)),o.name+' '+s.op)
 }
})
test('every set fits every pet, sit on the head and come off without a trace',()=>{
 for(const id of ['boksul','curl','wawa','dragon']){
  const m=petModel(new Scene(),id),count=()=>{let n=0;m.root.traverse(()=>n++);return n},bare=count(),box=new Box3(),at=new Vector3()
  for(let n=0;n<petClothes.length;n++){
   if(!petClothes[n])continue
   m.dress('shop-'+n);m.move(.4,0,.02);m.root.updateMatrixWorld(true)
   const [hat]=find(m,'pet-hat'),[coat]=find(m,'pet-coat');box.setFromObject(coat);box.getCenter(at)
   assert.ok(box.min.y>-.12&&Math.abs(at.x)<.3,petClothes[n].name+' on '+id);assert.ok(new Box3().setFromObject(hat).min.y>.4,petClothes[n].name+' hat on '+id)
   let tris=0;m.root.traverse(o=>{if(o.name.startsWith('pet-')&&o.geometry)tris+=o.geometry.index.count/3});assert.ok(tris<40000,petClothes[n].name+' '+tris)
  }
  m.dress('sheep');assert.equal(find(m,'pet-hat').length,0);m.dress('base');assert.ok(count()>=bare)
 }
})
test('ruby wings beat, and a trail stays a bounded handful of instances',()=>{
 const scene=new Scene(),m=petModel(scene,'boksul');m.dress('shop-41')
 const pose=()=>find(m,'pet-charm').map(o=>o.parent.rotation.y.toFixed(3)).join();m.move(0,0,.02);const a=pose();m.move(.5,0,.02);assert.notEqual(pose(),a)
 const s=petSparkles(scene)
 for(let i=0;i<900;i++){m.root.position.x+=.05;s.leave(0,[m.root],1/30);s.tick(1/30)}
 const mesh=scene.getObjectByName('pet-trail-0');assert.ok(mesh.count>3&&mesh.count<=72);for(let i=0;i<120;i++)s.tick(1/30);assert.equal(mesh.count,0);assert.equal(mesh.visible,false)
 s.leave(-1,[m.root],1);assert.equal(scene.getObjectByName('pet-trail--1'),undefined)
})
