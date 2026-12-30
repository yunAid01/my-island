import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fitOutfit,visibleOutfitBounds} from '../../src/render/wardrobe/outfit-framing.ts'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {dressPlayer,outfitSample} from '../../src/render/player-clothes.ts'
import {previewRunningGear,runningShopPilot,wardrobeCabinet} from '../../src/render/people/running-gear-pilot.ts'
test('full standing avatar from four sides fits preview and hidden rigs do not enlarge it',()=>{
 const scene=new T.Scene(),actor=friend(scene,false),camera=new T.OrthographicCamera(-1,1,1,-1,.05,16)
 const giant=new T.Mesh(new T.BoxGeometry(100,100,100));giant.visible=false;actor.root.add(giant)
 for(const index of [1,4,13,15,119,120,121,123,124]){
  applyAvatar(actor.root,'hyoseon');dressPlayer(actor.root,index);actor.animate(.45,0,false)
  for(const turn of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   actor.root.rotation.y=turn;assert(fitOutfit(actor.root,camera))
   const b=visibleOutfitBounds(actor.root);assert(b.max.y-b.min.y<5)
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
    const point=new T.Vector3(x,y,z).project(camera)
    assert(Math.abs(point.x)<1&&Math.abs(point.y)<1,'outside '+index)
   }
  }
 }
})
test('catalog has visible coat and paired boots, safe preview accessory scope',()=>{
 const sample=outfitSample(1)
 assert.equal(sample.pieces.length,4);assert(sample.pieces[1].geometry.getAttribute('position').count>0)
 assert(sample.pieces[2].geometry.getAttribute('position').count>0)
 assert.equal(sample.pieces[2].geometry,sample.pieces[3].geometry);sample.dispose()
 const scene=new T.Scene(),a=friend(scene,false),b=friend(scene,true)
 assert(previewRunningGear(a.root,true));assert(a.root.getObjectByName('pilot-running-glasses').visible)
 assert(!b.root.getObjectByName('pilot-running-glasses'))
 previewRunningGear(a.root,false);assert(!a.root.getObjectByName('pilot-running-glasses').visible)
})
test('shop and wardrobe have bounded geometry and grounded display footprint',()=>{
 for(const root of [runningShopPilot(),wardrobeCabinet()]){
  const b=visibleOutfitBounds(root);assert(b.min.y>=-.05&&b.min.y<.1)
  assert(b.max.y>1);assert(b.max.x-b.min.x<6)
 }
})
