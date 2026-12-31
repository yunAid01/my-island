import test from 'node:test'
import assert from 'node:assert/strict'
import {rods,validRods,buyRod,equipRod,equippedRod} from '../src/world/fishing/gear/fishing-rods.ts'
import {lavaFish} from '../src/world/fishing/catalog/lava-fish.ts'
import {fish,canCatch,choose,record,restore} from '../src/world/fishing/catalog/fishing.ts'
import {lavaRodSale,lavaTarget,molten,lavaCastAllowed,safeLavaShore} from '../src/world/fishing/lava-fishing.ts'
import {validProfile} from '../server/profile-state.js'
import {settlement} from '../src/world/land/settlement.ts'
import {counter} from '../src/world/shops/port-shops.ts'
import {spanFor} from '../src/world/land/scale.ts'
import {trophy} from '../src/render/shops/trophy.ts'
import {gripModel,rodLooks} from '../src/render/fishing/gear/fishing-gear-look.ts'
import * as T from 'three'
test('existing rod ids and fish names unchanged; new lava catch IDs append',()=>{
 assert.deepEqual(rods.slice(0,-1).map(r=>r.id),['basic','river','ocean','star','willow','coral','comet'])
 assert.equal(fish.length,482)
 assert.equal(lavaFish.length,7)
 assert.equal(new Set(fish.map(f=>f.name)).size,482)
 assert.deepEqual(fish.slice(295,302).map(f=>f.name),lavaFish.map(f=>f.name))
 assert(validRods({owned:['river','comet'],equipped:'river'}))
 assert(!validRods({owned:[],equipped:'lava'}))
})
test('lava rod only sold at local lava counter, no duplicate charge, persistent normal gear',()=>{
 const home={miles:1200},at=counter('lava',0)
 assert(!buyRod(home,'lava'))
 assert(!lavaRodSale(false,'lava',0,at,home))
 assert(!lavaRodSale(true,'home',0,counter('home',0),home))
 assert(!lavaRodSale(true,'lava',0,{...at,x:at.x+20},home))
 assert(lavaRodSale(true,'lava',0,at,home))
 assert.equal(home.miles,550)
 assert(!lavaRodSale(true,'lava',0,at,home))
 assert.equal(home.miles,550)
 assert.equal(equippedRod(home).id,'lava')
 assert(validRods(JSON.parse(JSON.stringify(home.rodRack))))
 assert(equipRod(home,'basic'))
 assert(equipRod(home,'lava'))
 const local=settlement(null);local.miles=1000;assert(lavaRodSale(true,'lava',0,at,local))
 assert(validRods(settlement(JSON.stringify(local)).rodRack))
 assert(!validProfile({version:1,role:0,home:local,fish:{},gifts:[],tool:'rod',spot:{zone:'lava',seed:0,...at,yaw:0}},0))
})
test('wrong rod and non-lava water cannot catch molten fish, correct periods and journal savings',()=>{
 const seen=new Set()
 for(const h of [8,20])for(let i=0;i<100;i++){
  const roll=i/100
  const f=choose('lava',h,roll,0,'lava','lava')
  assert(lavaFish.some(s=>s.name===f.name))
  seen.add(f.name)
  assert.equal(choose('lava',h,roll,0,'comet','lava'),undefined)
  assert.equal(choose('lava',h,roll,0,'lava','sea'),undefined)
  assert.equal(choose('home',h,roll,0,'lava','lava'),undefined)
 }
 assert.equal(seen.size,7)
 for(const f of lavaFish){
  assert(canCatch(f.name,'lava','lava'))
  assert(!canCatch(f.name,'comet','lava'))
  assert(!canCatch(f.name,'lava','sea'))
 }
 const old=fish[0],book={}
 record(book,old.name,23);record(book,lavaFish[0].name,18)
 assert.deepEqual(restore(JSON.stringify(book)),book)
})
test('actual molten channel is found from a dry rock stance for three seeds; wrong gear denied',()=>{
 for(const seed of [0,1,2]){
  const span=spanFor('lava')
  let found
  search:for(let radius=1.66*span;radius<=3.35*span;radius+=1.15)for(let k=0;k<32;k++){
   const a=k*Math.PI/16,x=Math.cos(a)*radius,z=-2*span+Math.sin(a)*radius
   if(!safeLavaShore(seed,x,z))continue
   const spot=lavaTarget('lava',seed,x,z,a+Math.PI)
   if(spot){found={x,z,spot};break search}
  }
  assert(found,'no reachable shore for seed '+seed)
  const {x,z,spot}=found
  assert(molten(seed,x+Math.sin(spot.yaw)*spot.distance,z+Math.cos(spot.yaw)*spot.distance))
  assert(!molten(seed,x,z))
  const home={miles:1000}
  assert(!lavaCastAllowed(true,'lava',seed,x,z,spot,home))
  assert(lavaRodSale(true,'lava',seed,counter('lava',seed),home))
  assert(lavaCastAllowed(true,'lava',seed,x,z,spot,home))
  assert(!lavaCastAllowed(false,'lava',seed,x,z,spot,home))
  assert(!lavaCastAllowed(true,'home',seed,x,z,spot,home))
  assert.equal(lavaTarget('home',seed,x,z,0),null)
 }
})
test('actual 3D trophy renderer has finite distinct incandescent models and new rod grip',()=>{
 const dimensions=[]
 for(const f of lavaFish){
  const root=new T.Group(),display=trophy(root)
  display(f.name,f.color,0)
  root.updateMatrixWorld(true)
  const size=new T.Box3().setFromObject(root).getSize(new T.Vector3())
  assert(size.x>0&&size.y>0&&size.z>0&&[size.x,size.y,size.z].every(Number.isFinite))
  let lit=false;root.traverse(o=>{if(o.isMesh&&o.material.emissiveIntensity>=.4&&o.material.emissiveMap)lit=true})
  assert(lit)
  dimensions.push(size.toArray().map(x=>x.toFixed(2)).join('/'))
  display.dispose()
 }
 assert.equal(new Set(dimensions).size,7)
 assert.equal(rodLooks.length,8)
 const grip=gripModel(7)
 assert(grip.isMesh&&grip.geometry.attributes.position.count>0)
})
