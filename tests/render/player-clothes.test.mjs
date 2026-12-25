import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {friend} from '../../src/render/friends.ts'
import {guestStyle} from '../../src/render/guest-style.ts'
import {outfit} from '../../src/render/outfit.ts'
import {clothes} from '../../src/world/player-clothes.ts'
import {dressPlayer,outfitSample} from '../../src/render/player-clothes.ts'

function model(role){
 const actor=friend(new Scene(),role===1)
 if(role>=2)guestStyle(actor.root,role)
 const obj=name=>actor.root.getObjectByName(name)
 const sleeve=()=>{
  let dye
  actor.root.traverse(m=>{if(m.material?.userData?.animatedSleeve)dye=m.material.color.getHex()})
  return dye
 }
 actor.animate(2,0,false)
 return {actor,obj,sleeve}
}

const cutOf=g=>{const p=g.getAttribute('position').array;let h=p.length;for(let i=0;i<p.length;i+=7)h=(h*31+Math.round(p[i]*2000))|0;return h}

test('every outfit has its own physical hat and tailored coat, without replacing the portrait',()=>{
 const {actor,obj}=model(1)
 const portrait=obj('face').material,hatCuts=new Set(),coatCuts=new Set()
 for(let i=1;i<clothes.length;i++){
  dressPlayer(actor.root,i)
  actor.animate(2,.5,false,1)
  assert.equal(obj('home-outfit').visible,false)
  assert.ok(obj('boutique-hat').visible&&obj('boutique-coat').visible)
  assert.ok(obj('face').material===portrait)
  assert.equal(obj('boutique-hat').parent.name,'portrait-head')
  assert.equal(actor.root.getObjectsByProperty('name','boutique-boot').length,2)
  assert.equal(obj('boutique-boot').parent.name,'stride-boot')
  const hat=obj('boutique-hat').geometry,coat=obj('boutique-coat').geometry
  hat.computeBoundingBox()
  assert.ok(hat.boundingBox.max.y>(i<18?.72:.48)&&hat.boundingBox.max.y<1.65)
  // Compare the cut itself, never the colour.
  hatCuts.add(cutOf(hat))
  coatCuts.add(cutOf(coat))
 }
 assert.equal(hatCuts.size,clothes.length-1)
 assert.equal(coatCuts.size,clothes.length-1)
})

test('the four players recover their own clothes after a voyage or invalid selection',()=>{
 for(let i=0;i<4;i++){
  const {actor,obj,sleeve}=model(i)
  const base=sleeve()
  dressPlayer(actor.root,2)
  actor.animate(1,0,false)
  assert.equal(sleeve(),clothes[2].color)
  const cloth=obj('boutique-coat')
  const travel=outfit(actor.root,'deep',i)
  actor.animate(2,0,false)
  assert.ok(!cloth.visible&&!obj('boutique-hat').visible&&!obj('boutique-boot').visible)
  assert.equal(sleeve(),travel.userData.sleeve)
  dressPlayer(actor.root,4)
  assert.ok(!cloth.visible)
  travel.visible=false
  actor.animate(3,0,false)
  assert.ok(cloth.visible&&obj('boutique-hat').visible)
  assert.equal(sleeve(),clothes[4].color)
  dressPlayer(actor.root,999)
  actor.animate(4,0,false)
  assert.ok(!cloth.visible&&obj('home-outfit').visible)
  assert.equal(sleeve(),base)
 }
})

test('players share the cut but may move and change independently',()=>{
 const a=model(0),b=model(1)
 for(const p of [a,b])dressPlayer(p.actor.root,3)
 assert.ok(a.obj('boutique-hat').geometry===b.obj('boutique-hat').geometry)
 dressPlayer(a.actor.root,undefined)
 assert.ok(!a.obj('boutique-hat').visible&&b.obj('boutique-hat').visible)
})

test('seasonal cuts have complete meshes, different silhouettes and stay within the fitting mirror',()=>{
 const {actor,obj}=model(0)
 assert.ok(clothes.length>=18)
 const silhouettes=new Set()
 for(let i=6;i<18;i++){
  dressPlayer(actor.root,i)
  actor.animate(1,0,false)
  for(const piece of ['boutique-hat','boutique-coat','boutique-boot']){
   const mesh=obj(piece)
   const g=mesh.geometry
   g.computeBoundingBox()
   for(const a of ['normal','position','color'])assert.ok(g.getAttribute(a).array.every(Number.isFinite))
   assert.ok(g.getAttribute('position').count<30000)
   if(piece==='boutique-hat'){
    const {max,min}=g.boundingBox
    assert.ok(max.y<1.22&&max.x<1.23&&min.x> -1.23,clothes[i].id)
    silhouettes.add([max.x,min.x,max.y,min.y].map(v=>v.toFixed(2)).join(','))
   }
  }
 }
 assert.equal(silhouettes.size,12)
})

test('the wardrobe can switch a hat independently of clothing',()=>{
 const {actor,obj}=model(0)
 dressPlayer(actor.root,1)
 const coat=obj('boutique-coat').geometry,original=obj('boutique-hat').geometry
 dressPlayer(actor.root,1,3)
 assert.notEqual(obj('boutique-hat').geometry,original)
 assert.equal(obj('boutique-coat').geometry,coat)
 dressPlayer(actor.root,1,0)
 actor.animate(3,0,false)
 assert.equal(obj('boutique-hat').visible,false)
 assert.equal(obj('boutique-coat').visible,true)
 dressPlayer(actor.root,1)
 assert.equal(obj('boutique-hat').geometry,original)
})

test('all hundred season sets are complete, fit the mirror and stay light enough for four players',()=>{
 let total=0
 for(let i=18;i<clothes.length;i++){
  const {pieces,dispose}=outfitSample(i),[hat,coat]=pieces.map(m=>m.geometry)
  let triangles=0
  for(const g of [hat,coat]){
   g.computeBoundingBox()
   for(const a of ['normal','position','color'])assert.ok(g.getAttribute(a).array.every(Number.isFinite),clothes[i].id+' '+a)
   triangles+=g.index.count/3
  }
  assert.ok(triangles<55000,clothes[i].id+' '+triangles)
  total+=triangles
  const {max,min}=hat.boundingBox
  assert.ok(max.y<1.3&&max.x<1.3&&min.x>-1.3,clothes[i].id+' '+[max.x,min.x,max.y])
  assert.ok(coat.boundingBox.min.y>.0&&coat.boundingBox.max.y<1.3,clothes[i].id+' '+coat.boundingBox.max.y+' '+coat.boundingBox.min.y)
  dispose()
 }
 assert.ok(total/100<28000,'average '+total/100)
})
test('the ruby dress turns by itself on whoever wears it and leaves nothing behind',()=>{
 const {actor,obj}=model(1),ruby=clothes.findIndex(o=>o.ruby),charms=()=>actor.root.getObjectsByProperty('name','boutique-charm')
 dressPlayer(actor.root,ruby);assert.equal(charms().length,4);actor.root.updateMatrixWorld(true)
 const real=performance.now,at=ms=>{performance.now=()=>ms;try{return charms().map(m=>{m.onBeforeRender();return m.matrixWorld.elements.map(n=>n.toFixed(4)).join()})}finally{performance.now=real}}
 const a=at(1000),b=at(1600);for(let i=0;i<4;i++)assert.notEqual(a[i],b[i])
 // The charms go with the coat on a voyage, and with the dress when it is changed.
 assert.equal(charms()[0].parent.name,'boutique-coat');dressPlayer(actor.root,20);assert.equal(charms().length,0);dressPlayer(actor.root,0);assert.ok(obj('home-outfit').visible)
 const sample=outfitSample(ruby);assert.equal(sample.pieces[1].children.length,4);sample.dispose()
})
