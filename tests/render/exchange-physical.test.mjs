import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Raycaster,Scene,Vector3,Group} from 'three'
import {townFront} from '../../src/render/town-fronts/town-fronts.ts'
import {town,townDoor,townBlocked,nearTown} from '../../src/world/plaza/new-town.ts'
import {span,rise} from '../../src/world/travel/journey.ts'
import {interior,interiorClear,entrance} from '../../src/world/shops/shop-interiors.ts'
import {tradingFloor} from '../../src/render/shops/exchange-hall.ts'
import {joiner} from '../../src/render/parts/house-kit.ts'

test('exchange masonry joins the gable on all three enclosed sides within the existing lot',()=>{
 const world=new Scene();world.scale.set(span,rise,span)
 const root=townFront(world,'exchange');world.updateMatrixWorld(true)
 const base=root.getWorldPosition(new Vector3()),mesh=root.getObjectByName('exchange-building')
 const hit=(local,direction)=>new Raycaster(new Vector3(...local).add(base),new Vector3(...direction)).intersectObject(mesh,false)[0]
 for(const side of [-1,1]){
  const p=hit([side*10,6.12,0],[-side,0,0])
  assert.ok(p && Math.abs(p.point.x-base.x)>5.3 && Math.abs(p.point.x-base.x)<town.exchange.w)
 }
 const rear=hit([0,6.12,-10],[0,0,1]);assert.ok(rear&&rear.point.z-base.z< -3.4)
 // Doors and public footpath remain where the existing collision/entry expects.
 const d=townDoor('exchange');assert.equal(nearTown(d.x,d.z),'exchange');assert.equal(townBlocked(d.x,d.z),false)
})

test('exchange ornaments stay supported by the veranda and solid raised back wall',t=>{
 const world=new Scene();world.scale.set(span,rise,span)
 const root=townFront(world,'exchange');world.updateMatrixWorld(true)
 const base=root.getWorldPosition(new Vector3()),mesh=root.getObjectByName('exchange-building')
 // Veranda under the A-frame and planter (sole footprint, not the wider roof).
 for(const x of [-2.94,-2.44,2.75]){
  const at=new Vector3(x*2,.8,1.82*2).add(base)
  const contact=new Raycaster(at,new Vector3(0,-1,0)).intersectObject(mesh,false)[0]
  assert.ok(contact&&contact.point.y>base.y+.55)
 }
 const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true}),old=globalThis.document
 globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx})};t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 const scene=new Scene(),parts=new Group(),k=joiner(151);scene.add(parts);tradingFloor(scene,parts,k);const fixed=k.bake('exchange-fixed')
 parts.add(fixed);scene.updateMatrixWorld(true)
 const {x,z}=interior('exchange')
 for(const a of [-x+1,0,x-1]){
  const back=new Raycaster(new Vector3(a,3.86,-z-1),new Vector3(0,0,1)).intersectObject(fixed,false)[0]
  assert.ok(back&&back.point.z < -z+.02, 'high ornament has wall support')
 }
 const bounds=new Box3().setFromObject(fixed)
 assert.ok(bounds.max.y<4.2&&bounds.min.y>-.03)
 const door=entrance('exchange');assert.ok(interiorClear('exchange',door.x,door.z))
})

test('exchange rear fittings layer onto structural wall without crossing the existing rear lot',()=>{
 const world=new Scene();world.scale.set(span,rise,span)
 const root=townFront(world,'exchange');world.updateMatrixWorld(true)
 const base=root.getWorldPosition(new Vector3()),mesh=root.getObjectByName('exchange-building')
 const back=(x,y)=>new Raycaster(new Vector3(x*2,y*2,-10).add(base),new Vector3(0,0,1)).intersectObject(mesh,false)[0]?.point.z-base.z
 for(const x of [-2.42,-.76,.76,2.42]){
  const shaft=back(x,1.7),foot=back(x,.53),header=back(x,2.88)
  assert.ok(shaft < -3.75&&shaft > -town.exchange.d)
  assert.ok(foot < shaft&&header < shaft&&foot > -town.exchange.d)
 }
 for(const x of [-1.58,1.58])assert.ok(back(x,.89)<-3.9&&back(x,.89)>-town.exchange.d)
 assert.ok(back(0,1.67)<-3.9&&back(0,1.67)>-town.exchange.d)
 assert.equal(nearTown(base.x,base.z-town.exchange.d-1),undefined)
})

test('two occupied wings flank the hall with a broad staircase and room inside for both quotation boards',()=>{
 const world=new Scene();world.scale.set(span,rise,span)
 const root=townFront(world,'exchange');world.updateMatrixWorld(true)
 const base=root.getWorldPosition(new Vector3()),building=root.getObjectByName('exchange-building')
 const surface=(x,z)=>new Raycaster(base.clone().add(new Vector3(x,12,z)),new Vector3(0,-1,0)).intersectObject(building,false)[0]?.point.y-base.y
 for(const side of [-1,1]){
  assert.ok(surface(side*8,0)>4.5)
  assert.ok(surface(side*3.25,4.6)>.06)
  assert.ok(townBlocked(base.x+side*8,base.z))
  assert.ok(!townBlocked(base.x+side*(town.exchange.w+.5),base.z))
 }
 const room=interior('exchange')
 assert.ok(room.x>=11&&room.z>=8)
 for(const item of room.stands.filter(s=>s.id==='rise'||s.id==='fall'))assert.ok(Math.abs(item.x)>9)
})
