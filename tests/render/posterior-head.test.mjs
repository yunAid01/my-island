import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {roundPosterior,roundedBackZ,posteriorBulge} from '../../src/render/people/posterior-head.ts'
import {patterns} from '../../src/render/parts/patterns.ts'
import {byteView,decodeBase64} from '../../src/render/atelier/binary-mesh.ts'
import {shell} from '../../src/render/wardrobe/tailoring.ts'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {friendAvatars} from '../../src/world/wardrobe/avatar.ts'
import {dressPlayer} from '../../src/render/player-clothes.ts'
import {guestStyle} from '../../src/render/people/guest-style.ts'
import {outfit} from '../../src/render/wardrobe/outfit.ts'
import {neighborModel} from '../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../src/world/residents/roster/neighbors.ts'
import {friendResidentModel} from '../../src/render/residents/visual/friend-resident-model.ts'
import {friendResidents} from '../../src/world/residents/roster/friend-residents.ts'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
function rear(mesh){mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.min.z}
test('deformation is rear-only, subtle and idempotent; UV, index and original face height unchanged',()=>{
 assert.equal(posteriorBulge,.04)
 const g=new T.SphereGeometry(.6,32,20),copy=g.clone(),before=copy.getAttribute('position')
 roundPosterior(g);const p=g.getAttribute('position'),n=g.getAttribute('normal')
 let count=0;const used=new Set(g.index.array)
 for(let i=0;i<p.count;i++){
  const y=before.getY(i),z=before.getZ(i)
  close(p.getX(i),before.getX(i));close(p.getY(i),y);close(p.getZ(i),roundedBackZ(y,z))
  if(z>=-.1||y<=-.54||y>=.3)close(p.getZ(i),z)
  else if(p.getZ(i)<z)count++
  if(used.has(i))assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(n,i).length()-1)<1e-5)
 }
 assert(count>0);assert.deepEqual(g.getAttribute('uv').array,copy.getAttribute('uv').array);assert.deepEqual(g.index.array,copy.index.array)
 const after=p.array.slice();roundPosterior(g);assert.deepEqual(p.array,after)
})
test('native skull and both hairstyles preserve raw pattern UV, front, crown, width and index count',()=>{
 for(const name of ['cheeks','part','bangs']){
  const [n,encoded]=patterns[name],data=byteView(decodeBase64(encoded)),g=shell(name),p=g.getAttribute('position'),uv=g.getAttribute('uv')
  assert.equal(p.count,data.byteLength/6);let changed=0
  for(let i=0;i<p.count;i++){
   const x=data.getInt16(6*i,true)*.0001,y=data.getInt16(6*i+2,true)*.0001,z=data.getInt16(6*i+4,true)*.0001
   close(p.getX(i),x);close(p.getY(i),y);close(p.getZ(i),roundedBackZ(y,z))
   close(uv.getX(i),z<-.1?(x>0?1:0):.5+x/1.6);close(uv.getY(i),z<-.1?0:.5+y/1.6)
   if(p.getZ(i)<z-1e-5)changed++
  }
  assert(changed>n);assert(g.index.count>0)
 }
})
test('selected home humans retain identity and fitted headwear, uncovered expedition head shapes are not blindly changed',async()=>{
 await drawnReady
 const scene=new T.Scene(),a=friend(scene,false),root=a.root
 const compatible=[...friendAvatars,'jinju','park','seo','jjun','taeyoung','beomjin','seoyeon']
 for(const key of compatible){
  applyAvatar(root,key);dressPlayer(root,18);a.animate(1,0,false)
  const head=root.getObjectByName('play-'+key),mesh=head.getObjectByProperty('isMesh',true)
  let face;head.traverse(o=>{if(o.isMesh&&o.name.endsWith('-face'))face=o})
  assert(face&&mesh);assert.ok(rear(face)<(key==='jinju'?-.53:-.58),key)
  assert.ok(root.getObjectByName('boutique-hat').visible)
  const faceUv=face.geometry.getAttribute('uv').array.slice()
  applyAvatar(root,key+'/bob-honey');a.animate(1,0,false)
  assert.deepEqual(face.geometry.getAttribute('uv').array,faceUv)
 }
 for(const key of ['lava-0','ice-2','desert-1','amazon-0']){
  applyAvatar(root,key);a.animate(1,0,false)
  const face=root.getObjectByName('play-'+key).getObjectByName('folk-face')
  close(rear(face),-.562)
 }
 applyAvatar(root);a.animate(1,0,false);assert.ok(root.getObjectByName('face').visible)
 for(const role of [2,3]){const actor=friend(scene,role===3);guestStyle(actor.root,role);const travel=outfit(actor.root,'ice',role%2);actor.animate(1,0,false);assert.ok(actor.root.getObjectByName('travel-hat').visible);assert.ok(rear(actor.root.getObjectByName('face'))<-.63);travel.visible=false}
})
test('compatible resident head and hair rigs use rounded back, including ten friend-world residents',()=>{
 const scene=new T.Scene()
 for(const spec of residents.flat()){const actor=neighborModel(scene,spec);assert.ok(rear(actor.root.getObjectByName('neighbor-face'))<-.59)}
 for(const world of ['gang-park-park-min','hyoseon-hyerin'])for(const spec of friendResidents(world)){
  const actor=friendResidentModel(scene,spec);assert.ok(rear(actor.root.getObjectByName('friend-face'))<-.59)
 }
})
