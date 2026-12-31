import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Quaternion,Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {dressPlayer} from '../../src/render/player-clothes/runtime.ts'
import {clothes} from '../../src/world/wardrobe/player-clothes.ts'

const sitter=park=>{const a=friend(new Scene(),park);a.animate(0,0,false);return a}
const boots=a=>a.root.getObjectsByProperty('name','stride-boot')
test('a resting body dangles its real legs in front of the seat and above the ground',()=>{
 for(const park of [false,true]){
  const a=sitter(park)
  let kick=0
  for(let t=0;t<20;t+=.05){
   a.restPose(t);a.root.updateMatrixWorld(true)
   assert.equal(a.root.getObjectByName('riding-limbs').visible,false)
   const shoes=boots(a).map(b=>new Box3().setFromObject(b))
   for(const b of shoes){
    // Every seat's floor lies at the feet or lower; a cushion ends .3 m out.
    assert.ok(b.min.y>-.01,'boot in the floor '+b.min.y);assert.ok(b.max.z>.45,'foot under the seat '+b.max.z)
   }
   kick=Math.max(kick,Math.abs(shoes[0].max.z-shoes[1].max.z))
   // Hips rest on the cushion, .4 over the feet, neither floating nor sunk.
   const hem=new Box3().setFromObject(a.root.getObjectByName('home-outfit')).min.y
   assert.ok(age(t)||hem>.3&&hem<.45,'shirt hem '+hem)
  }
  assert.ok(kick>.08,'feet kick by turns')
 }
})
const age=t=>t<1.2
test('mittens rest in the lap and take hold of the ropes on a swing',()=>{
 const a=sitter(false),palm=new Vector3()
 const at=i=>a.root.getObjectByName('portrait-body').children.filter(o=>o.children.some(k=>k.name==='portrait-cuff'))[i].localToWorld(palm.set(0,-.375,0))
 a.restPose(3);a.root.updateMatrixWorld(true)
 for(const i of [0,1]){const p=at(i);assert.ok(Math.abs(p.x)<.3&&p.z>.2&&p.y<.75)}
 for(const rope of [.42,.76]){a.restPose(3,rope);a.root.updateMatrixWorld(true);for(const i of [0,1])assert.ok(Math.abs(Math.abs(at(i).x)-rope)<.06,rope+' '+at(i).x)}
})
test('standing up and riding leave nothing of the resting pose behind',()=>{
 const a=sitter(false),b=sitter(false)
 a.restPose(1);a.restPose(1.1)
 const read=o=>{o.root.updateMatrixWorld(true);return boots(o).map(x=>x.matrixWorld.elements.map(v=>+v.toFixed(6)))}
 a.animate(2,0,false);b.animate(2,0,false);assert.deepEqual(read(a),read(b))
 a.restPose(3);a.ridePose(4,new Quaternion())
 assert.ok(a.root.getObjectByName('riding-limbs').visible);assert.ok(boots(a).every(x=>!x.parent.visible))
})
test('skirts drape over the lap on a bench and fall again on standing up',()=>{
 for(const [i,o] of clothes.entries()){
  if(!['peach','flower','lemon'].includes(o.designer))continue
  const a=sitter(false);dressPlayer(a.root,i);a.animate(1,0,false)
  const coat=a.root.getObjectByName('boutique-coat'),standing=coat.geometry
  a.restPose(1.1);assert.notEqual(coat.geometry,standing,o.name)
  a.animate(1.2,0,false);a.animate(1.3,0,false);assert.equal(coat.geometry,standing,o.name)
 }
})
