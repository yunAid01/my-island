import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {restoreTransport,encodeTransport,selectVariant,selectedLand,selectedWater,transportEnabled,parkedVariant,ownsVariant,landVariants,waterVariants,variantDockShift} from '../src/world/vehicles/local-transport.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validWatercraft} from '../src/world/boats/watercraft.js'
import {personalVessel} from '../src/render/boats/personal-vessels.ts'
import {clubBerths,clubDock} from '../src/world/boats/watercraft-site.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {nativeVariant} from '../src/render/garage/native-variant.ts'
import {friend} from '../src/render/people/friends.ts'

import {drive} from '../src/world/city/driving.ts'
import {landVehicle} from '../src/render/vehicles/land-vehicles.ts'
import {chooseParking,personalParking} from '../src/render/garage/personal-parking.ts'
test('local variants purchase once, atomically persist with actual mileage, owner isolation and rollback',()=>{
 const w=settlement(null);w.miles=1000;let saved='';restoreTransport(w,null,true)
 const save=()=>{saved=encodeTransport(w,JSON.stringify(w));return true}
 assert(selectVariant(w,0,'road-bike',save));assert.equal(w.miles,750);assert.equal(selectedLand(w,0,'bike'),'road-bike');assert.equal(parkedVariant(w,0),'road-bike')
 assert(!ownsVariant(w,1,'road-bike'));assert.equal(selectedLand(w,1,'bike'),undefined)
 assert(selectVariant(w,0,'road-bike',save));assert.equal(w.miles,750)
 assert(!selectVariant(w,0,'mountain-bike',()=>false));assert.equal(w.miles,750);assert(!ownsVariant(w,0,'mountain-bike'))
 assert(!selectVariant(w,0,'delivery-scooter',save),'requires owned base motorcycle');assert(!selectVariant(w,0,'king-bear',save))
 const next=settlement(saved);assert(!Object.hasOwn(next,'localTransport'));restoreTransport(next,saved,true)
 assert.equal(next.miles,750);assert.equal(parkedVariant(next,0),'road-bike')
 assert(selectVariant(next,0,'road-bike',()=>true));assert.equal(next.miles,750)
 const online=settlement(saved);restoreTransport(online,saved,false);assert(!transportEnabled(online));assert(!selectVariant(online,0,'road-bike',()=>true));assert(!encodeTransport(online,JSON.stringify(online)).includes('localTransport'))
})
test('boats purchase only verified base family and rollback equipped base with purse on failure',()=>{
 const w=settlement(null);w.miles=1000;restoreTransport(w,null,true)
 assert(selectVariant(w,1,'kayak',()=>true));assert.equal(w.miles,920);assert.equal(selectedWater(w,1),'kayak');assert.equal(selectedWater(w,0),'raft');assert(validWatercraft(w.watercraft))
 assert(!selectVariant(w,1,'skiff',()=>true));assert(!selectVariant(w,1,'cruise',()=>true))
 const before=structuredClone(w.watercraft);assert(!selectVariant(w,1,'pedal',()=>false));assert.equal(w.miles,920);assert.deepEqual(w.watercraft,before);assert.equal(selectedWater(w,1),'kayak')
})
test('every supported vehicle retains native size, ground, seat, wheel and pedal contact',()=>{
 const box=r=>new T.Box3().setFromObject(r.root)
 for(const [id,base] of Object.entries(landVariants)){
  if(base==='dragon')continue
  const original=landVehicle(base),model=nativeVariant(id),a=box(original),b=box(model)
  assert.equal(model.seat,original.seat);assert(Math.abs(b.min.y)<1e-5)
  for(const n of ['x','z']){assert(b.min[n]>=a.min[n]-.03);assert(b.max[n]<=a.max[n]+.03)}
  assert(b.max.y<=a.max.y+.03);assert(model.root.getObjectByName('front-wheel'));assert(model.root.getObjectByName('back-wheel'))
  const wheel=model.root.getObjectByName('front-wheel'),before=wheel.rotation.x;model.move(1,.2,.2);assert.notEqual(wheel.rotation.x,before)
  if(base==='bike'){assert(model.root.getObjectByName('pedal-1'));assert.notEqual(model.phase(),0)}
 }
})
test('parking picks only level dry unoccupied spots outside house footprint',()=>{
 assert(chooseParking(0,()=>0,()=>true));assert.equal(chooseParking(0,()=>null,()=>true),undefined);assert.equal(chooseParking(0,()=>0,()=>false),undefined)
})

test('actual personal garage root is reserved, original rig hidden while ridden, then restored',()=>{
 const w=settlement(null),home=new T.Group();restoreTransport(w,null,true);const h=homeSites[0]
 const display=personalParking(home,()=>w,()=>0,()=>true);let riding=false
 display.tick(h,()=>riding?'bike':undefined)
 const bay=home.getObjectByName('personal-garage-0'),rig=home.getObjectByName('land-city-bike')
 assert(bay&&rig);assert(bay.visible&&rig.visible);assert(display.blocked(bay.position.x,bay.position.z))
 riding=true;display.tick(h,()=>riding?'bike':undefined);assert(bay.visible&&!rig.visible)
 riding=false;display.tick(h,()=>undefined);assert(rig.visible)
})
test('all buyable boat hulls clear the actual native dock deck with attached seat and compatible offset',()=>{
 for(const [id,base] of Object.entries(waterVariants)){
  const boat=personalVessel(id),b=new T.Box3().setFromObject(boat.root),berth=clubBerths[base]
  const stern=berth.z+variantDockShift(id)+b.min.z
  assert(stern>clubDock.z+clubDock.depth/2+.08,id+' intersects dock')
  assert(b.containsPoint(boat.seat),id+' rider origin outside hull envelope')
 }
})

test('large local rides use existing base ownership, free dragon flight correction, no duplicate debit',()=>{
 const w=settlement(null);w.miles=20000;w.garage=['car','dragon'];restoreTransport(w,null,true)
 assert.equal(selectedLand(w,0,'dragon'),'king-dragon');assert(selectVariant(w,0,'king-dragon',()=>true));assert.equal(w.miles,20000)
 assert(selectVariant(w,0,'king-bear',()=>true));assert.equal(w.miles,15700);assert.equal(selectedLand(w,0,'dragon'),'king-bear');assert.equal(selectedLand(w,1,'dragon'),'king-dragon')
 assert(selectVariant(w,0,'king-bear',()=>true));assert.equal(w.miles,15700)
 assert(selectVariant(w,0,'sport-car',()=>true));assert.equal(w.miles,12500);assert.equal(selectedLand(w,0,'car'),'sport-car');assert.equal(parkedVariant(w,0),'city-bike','big rigs do not leak into tiny carport')
 assert(!selectVariant(w,0,'ufo',()=>true));assert(!selectVariant(w,0,'cute-mecha',()=>true))
 const raw=encodeTransport(w,JSON.stringify(w)),next=settlement(raw);restoreTransport(next,raw,true);assert.equal(next.miles,12500);assert.equal(selectedLand(next,0,'dragon'),'king-bear')
})
test('actual player occupies bear shoulder jige; hair/head clear and hand/foot targets follow real rig',()=>{
 const s=new T.Scene(),actor=friend(s,false),bear=nativeVariant('king-bear');actor.root.add(bear.root)
 assert(!bear.root.getObjectByName('seated-original-islander'))
 const head=actor.root.getObjectByName('portrait-head'),body=actor.root.getObjectByName('portrait-body'),plush=bear.root.getObjectByName('round-plush-bear-head'),limbs=actor.root.getObjectByName('riding-limbs')
 for(let i=0;i<80;i++){
  const t=i/60,steer=Math.sin(t*5);bear.move(t,.1,steer);actor.landPose('dragon',bear,t,steer);actor.root.updateMatrixWorld(true)
  const a=new T.Box3().setFromObject(head),b=new T.Box3().setFromObject(plush),bounds=new T.Box3().setFromObject(bear.root)
  assert(b.min.z-a.max.z>.035,'bear and player heads must remain separated');assert(Math.abs(bounds.min.y)<1e-5,'stance foot stays on ground')
  assert.equal(body.scale.x,.6)
  for(const [name,dx,dy,dz] of [['mitt',.30,.20,.10],['shoe',.36,-.22,.12]]){
   const nodes=limbs.children.filter(o=>o.name===name);assert.equal(nodes.length,2)
   for(const object of nodes){const p=object.getWorldPosition(new T.Vector3());assert(Math.abs(Math.abs(p.x)-dx)<1e-6);assert(Math.abs(p.y-bear.seat-dy)<1e-6);assert(Math.abs(p.z-bear.seatZ-dz)<1e-6)}
  }
 }
 actor.animate(3,0,false);assert.equal(body.scale.x,1,'dismount returns ordinary avatar scale')
})
test('actual native dragon lifts with rider and lands, keeps pose family/collision path',()=>{
 const r=nativeVariant('king-dragon'),actor=friend(new T.Scene(),false);actor.root.add(r.root);let wings=[]
 for(let i=1;i<=90;i++){
  const t=i/60;r.move(t,.10,.2);actor.landPose('dragon',r,t,.2);actor.root.updateMatrixWorld(true)
  const wing=r.root.getObjectByName('king-wing-1');wings.push(wing.rotation.z)
  if(i>40){assert(r.seat>2.65);assert(new T.Box3().setFromObject(r.root).min.y>.5)}
 }
 assert(Math.max(...wings)-Math.min(...wings)>.5)
 const frame=actor.root.getObjectByName('portrait-body');assert(frame.position.y>2.2)
 for(let i=91;i<=210;i++)r.move(i/60,0,0)
 assert.equal(r.seat,2.1);assert(Math.abs(new T.Box3().setFromObject(r.root).min.y)<1e-4)
 const same=drive('home',0,0,0,1,0,.05,'dragon',()=>true);assert.equal(same.x,0,'flight does not pass blocked ground')
})
