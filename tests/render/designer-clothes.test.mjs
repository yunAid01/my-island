import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Quaternion} from 'three'
import {clothes,wardrobe,chooseHat,changeClothes,validWardrobe} from '../../src/world/wardrobe/player-clothes.ts'
import {designerClothes,laterDesigner} from '../../src/world/wardrobe/designer-clothes.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {validProfile} from '../../server/profile-state.js'
import {lemonLap} from '../../src/render/player-clothes/designer/second-drop.ts'
import {clothRadius} from '../../src/render/player-clothes/designer/skirt.ts'
import {friend} from '../../src/render/people/friends.ts'
import {avatars} from '../../src/world/wardrobe/avatar.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {dressPlayer,outfitSample,outfitOnStand} from '../../src/render/player-clothes.ts'
import {rackItems,rackNames} from '../../src/render/wardrobe/tailor-parts.ts'
import {outfit} from '../../src/render/wardrobe/outfit.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'
const ids=[119,120,121,122,123,124],drop=[125,126,127,128,129,154,155,156,157,158],kits=[125,126,128,154,155,156,157,158],drawn=[157,158]
test('designer outfits append exactly in original order and preserve old saves/economy',()=>{
 assert.deepEqual(clothes.slice(119,130),designerClothes);assert.deepEqual(clothes.slice(154),laterDesigner);assert.deepEqual(laterDesigner.map(o=>[o.id,o.miles]),[['kd_t1_gold',180],['lck_hle',180],['lck_hle_jacket',280],['kd_spa',240],['kd_dungarees',300]])
 assert.deepEqual(designerClothes.map(o=>o.id),['kd_dkrc_blue','kd_peach_hanbok','kd_sky_hanbok','kd_dkrc_black','kd_lilac_flower','kd_formal_suit','kd_t1_white','kd_t1_black','kd_lemon','kd_track','kd_wave'])
 assert.deepEqual(designerClothes.map(o=>o.miles),[180,280,280,180,340,340,180,180,340,280,260])
 assert.deepEqual(rackNames[6],'꾸익디자이너');assert.deepEqual(rackItems(6),[...ids,...drop])
 const original={owned:[0,1,17,118],wearing:118,hat:17},closet=wardrobe(original),other=wardrobe(original),home=settlement(null)
 assert.deepEqual(closet,original);home.miles=1000
 for(const i of [...ids,...drop]){
  const price=clothes[i].miles
  home.miles=price-1;const before=structuredClone(closet);assert.equal(changeClothes(home,closet,i),false);assert.deepEqual(closet,before)
  home.miles=price;assert(changeClothes(home,closet,i));assert.equal(home.miles,0)
  assert.equal(chooseHat(closet,i),drawn.includes(i));assert.ok(validWardrobe(closet))
  assert.ok(validProfile({version:1,role:0,home,wardrobe:closet,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}},0))
  assert.deepEqual(other,original)
  assert(changeClothes(home,closet,0));assert(changeClothes(home,closet,i));assert.equal(home.miles,0)
  const pose={role:2,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0,wearing:i,wardrobe:closet}
  assert.equal(readPose(publicPose(pose),0).wearing,i);assert.ok(!('wardrobe' in publicPose(pose)))
 }
})
test('actual two owners share each new cut with independent dye, no authored hats/shoes, and all selected avatars keep head and grip',async()=>{
 await drawnReady
 const scene=new Scene(),a=friend(scene,false),b=friend(scene,true)
 for(const actor of [a,b])for(const avatar of [undefined,...avatars]){
  applyAvatar(actor.root,avatar)
  for(const i of ids){
   dressPlayer(actor.root,i);actor.animate(1,0,false)
   const root=actor.root,coat=root.getObjectByName('boutique-coat')
   assert(coat.visible);assert(!root.getObjectByName('boutique-hat').visible)
   assert(root.getObjectsByProperty('name','boutique-boot').every(m=>!m.visible))
   const logos=root.getObjectsByProperty('name','designer-dkrc-original-logo');assert.equal(logos.length,[119,122].includes(i)?1:0)
   if(avatar)assert(root.getObjectByName('play-'+avatar).visible)
   actor.animate(2,1,false,.1,'rod');root.updateMatrixWorld(true)
   const grip=root.getObjectByName('held-tool');assert(grip.visible&&grip.getWorldPosition(new Vector3()).toArray().every(Number.isFinite))
   actor.ridePose(2,new Quaternion());assert(root.getObjectByName('riding-limbs').visible)
   actor.animate(3,0,false)
  }
 }
 dressPlayer(a.root,119);dressPlayer(b.root,122);a.animate(1,0,false);b.animate(1,0,false)
 const tint=actor=>actor.root.getObjectByName('stride-thigh').material.color.getHex()
 assert.equal(tint(a),0x4b4c54);assert.equal(tint(b),0x4b603b)
 const old=tint(b);dressPlayer(a.root,120);a.animate(1,0,false);assert.equal(tint(b),old)
 dressPlayer(a.root,119,4);a.animate(1,0,false);assert(a.root.getObjectByName('boutique-hat').visible)
 const travel=outfit(a.root,'ice',0);a.animate(1,0,false);assert(!a.root.getObjectByName('boutique-coat').visible);travel.visible=false;a.animate(1,0,false)
 assert(a.root.getObjectByName('boutique-coat').visible)
 dressPlayer(a.root,0);a.animate(1,0,false);assert(!a.root.getObjectByName('boutique-coat').visible);assert.equal(tint(a),0x344666)
})
test('designer stands and fitting sample reuse identical authored coat geometry and exact supplied DKRC logo',()=>{
 for(const i of ids){
  const stand=outfitOnStand(i),sample=outfitSample(i)
  for(const cuts of [stand,sample.pieces]){
   const coat=cuts[1],g=coat.geometry;g.computeBoundingBox()
   for(const name of ['position','normal','color'])assert(g.getAttribute(name).array.every(Number.isFinite))
   assert(g.index.count/3<12000)
   assert(g.boundingBox.min.y>.06&&g.boundingBox.max.y<1.0)
   assert.equal(coat.getObjectsByProperty('name','designer-dkrc-original-logo').length,[119,122].includes(i)?1:0)
   assert(coat.getObjectByName('designer-display-limbs'))
  }
  assert.deepEqual(stand[1].geometry.getAttribute('position').array,sample.pieces[1].geometry.getAttribute('position').array)
  sample.dispose()
 }
})

test('full skirts share an independent lap cut, keep base stance on standing, and preserve separate pants',()=>{
 const scene=new Scene(),a=friend(scene,true),b=friend(scene,false)
 for(const index of [120,123]){
  dressPlayer(a.root,index);dressPlayer(b.root,index);a.animate(1,0,false);b.animate(1,0,false)
  const ac=a.root.getObjectByName('boutique-coat'),bc=b.root.getObjectByName('boutique-coat'),standing=ac.geometry
  standing.computeBoundingBox()
  assert.ok(standing.boundingBox.max.x>.48&&standing.boundingBox.min.x<-.48,'full hem')
  assert.equal(bc.geometry,standing)
  a.ridePose(2,new Quaternion());const lap=ac.geometry
  lap.computeBoundingBox();assert.notEqual(lap,standing)
  assert.ok(lap.boundingBox.max.x>.64&&lap.boundingBox.min.x<-.64,'lap spans bent knees')
  assert.equal(bc.geometry,standing,'other standing actor unaffected')
  b.ridePose(2,new Quaternion());assert.equal(bc.geometry,lap,'reuse one cached lap cut')
  a.animate(3,0,false);assert.equal(ac.geometry,standing)
  a.ridePose(4,new Quaternion());assert.equal(ac.geometry,lap)
  dressPlayer(a.root,119);a.animate(5,0,false);assert.notEqual(ac.geometry,lap)
 }
 for(const index of [119,121,122,124]){
  dressPlayer(a.root,index);a.animate(6,0,false)
  for(const leg of a.root.getObjectsByProperty('name','stride-thigh')){
   assert.equal(leg.material.color.getHex(),clothes[index].lower)
  }
 }
})

test('second drop: own sleeves follow standing, seated and snacking arms; the knit keeps the trousers, the dress swaps them and T1 kits bring their own',()=>{
 const scene=new Scene(),a=friend(scene,false),root=a.root
 const shown=()=>root.getObjectsByProperty('name','designer-sleeve').filter(m=>{for(let o=m;o;o=o.parent)if(!o.visible)return false;return true})
 const own=()=>root.getObjectsByProperty('name','designer-trousers').filter(m=>{for(let o=m;o;o=o.parent)if(!o.visible)return false;return true})
 const legs=()=>root.getObjectsByProperty('name','stride-thigh').map(m=>m.material)
 a.animate(1,0,false);const pants=legs()
 for(const i of drop){
  dressPlayer(root,i);a.animate(1,0,false);assert.equal(shown().length,2)
  if(i===127){
   assert.ok(legs().every((m,j)=>m!==pants[j]&&m.color.getHex()===0xffe4bd))
   const coat=root.getObjectByName('boutique-coat'),standing=coat.geometry
   a.ridePose(2,new Quaternion());assert.notEqual(coat.geometry,standing);root.updateMatrixWorld(true)
   const v=new Vector3()
   for(const name of ['riding-thigh','riding-shin'])for(const m of root.getObjectsByProperty('name',name)){
    const p=m.geometry.getAttribute('position')
    for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld)
     if(v.y>.24)assert.ok(Math.hypot(v.x,(v.z+.014)/.91)<clothRadius(lemonLap,v.y)*.963,name+' stays under the lap')
    }
   }
   a.animate(1,0,false);assert.equal(coat.geometry,standing)
   for(let k=0;k<2;k++){a.animate(1,0,false);a.play('chair',1,9,-1)}
   coat.geometry.computeBoundingBox();assert.ok(coat.geometry.boundingBox.min.y>.285,'chair drape stays above the seat')
   a.play('',1,9,-1);for(let k=0;k<2;k++)a.animate(1,0,false);assert.equal(coat.geometry,standing)
  }else if(kits.includes(i))assert.ok(legs().every((m,j)=>m!==pants[j]&&m.color.getHex()===(drawn.includes(i)?clothes[i].lower:0x252328)))
  else assert.deepEqual(legs(),pants)
  assert.equal(own().length,kits.includes(i)?4:0)
  a.ridePose(2,new Quaternion());assert.equal(shown().length,2);assert.equal(own().length,kits.includes(i)?4:0)
  for(const m of own())assert.ok(m.geometry.getAttribute('position').array.every(Number.isFinite))
  root.updateMatrixWorld(true)
  for(const m of shown())assert.ok(Math.abs(m.matrixWorld.determinant())>1e-5,'seated sleeve has volume')
  a.animate(1,0,false);a.snack({kind:'tea',age:1.7});assert.equal(shown().length,2);a.snack()
 }
 dressPlayer(root,119);a.animate(1,0,false);assert.equal(shown().length,0)
 dressPlayer(root,0);a.animate(1,0,false);assert.equal(shown().length,0);assert.equal(own().length,0);assert.deepEqual(legs(),pants)
})
test('second drop: finite, light cuts inside the coat envelope',()=>{
 for(const i of drop){
  const sample=outfitSample(i),g=sample.pieces[1].geometry;g.computeBoundingBox()
  for(const name of ['position','normal','color'])assert(g.getAttribute(name).array.every(Number.isFinite),name)
  assert(g.index.count/3<10000,String(g.index.count/3));assert(g.boundingBox.min.y>.06&&g.boundingBox.max.y<1)
  sample.dispose()
 }
})

test('hand-drawn sets bring their own headwear, worn with the set or lent to another outfit',()=>{
 const scene=new Scene(),root=friend(scene,false).root,hat=()=>root.getObjectByName('boutique-hat')
 for(const i of drawn){
  dressPlayer(root,i);assert(hat().visible);const own=hat().geometry
  own.computeBoundingBox();assert(own.index.count/3<16000,String(own.index.count/3));assert(own.boundingBox.min.y>-.2&&own.boundingBox.max.y<1.1)
  for(const name of ['position','normal','color'])assert(own.getAttribute(name).array.every(Number.isFinite),name)
  dressPlayer(root,125,i);assert(hat().visible);assert.equal(hat().geometry,own)
  dressPlayer(root,i,0);assert(!hat().visible,'the hat comes off on its own')
  dressPlayer(root,i,4);assert.notEqual(hat().geometry,own)
  dressPlayer(root,i,125);assert(!hat().visible,'a shirt alone lends no hat')
 }
})
