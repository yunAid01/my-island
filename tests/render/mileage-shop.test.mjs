import {homeReserved} from '../../src/world/nature/forage.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {market} from '../../src/render/shops/market.ts'
import {mileageShopDoor,mileageShopSite,mileageShopBlocked,nearMileageShop} from '../../src/world/shops/mileage-shop.ts'
import {shops,atStore,streetBlocked} from '../../src/world/plaza/high-street.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'
import {canTill} from '../../src/world/farming/free-farm.ts'
import {clearTownGround} from '../../src/world/plaza/new-town.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {assertHomeRoute,pass} from '../support/home-walk-fixture.mjs'
import {span,rise,walkingGround} from '../../src/world/travel/journey.ts'
import {districtLane} from '../../src/world/harbor/harbor-district.ts'
import {wanderPass} from '../../src/world/residents/life/resident-ground.ts'
import {habitat} from '../../src/world/land/biome.ts'

test('mileage kiosk uses the existing reserved apron without claiming a legal saved cell',()=>{
 const {x,z,halfWidth:w,halfDepth:d}=mileageShopSite,s=settlement(null)
 assert.ok(Math.abs(z-shops[0].z)<1&&x>shops[0].x)
 for(let a=Math.floor(x-w-1.15);a<=x+w+1.15;a++)for(let b=Math.floor(z-d-1.15);b<=z+d+1.15;b++){
  if(Math.abs(a-x)>w+1.15||Math.abs(b-z)>d+1.15)continue
  assert.equal(freeGround(a,b),false,'existing decor '+a+','+b)
  assert.equal(canTill(s,'home',0,{x:a,z:b}),false,'existing farm '+a+','+b)
 }
 for(let a=x-w+.01;a<x+w;a+=.15)for(let b=z-d+.01;b<z+d;b+=.15){
  assert.equal(walkingGround('home',0,a,b),0);assert.ok(!districtLane(a,b,.9))
  assert.ok(mileageShopBlocked(a,b)&&streetBlocked(a,b)&&!wanderPass(a,b))
 }
 assert.ok(!habitat('home',0).some(p=>mileageShopBlocked(p.x,p.z)&&!homeReserved(p.x,p.z)))
 assert.ok(!mileageShopBlocked(10,7.4))
 // The old legal cells outside this reserve remain placed and planted.
 assert.ok(freeGround(-6,19));assert.ok(canTill(s,'home',0,{x:-6,z:18}))
 s.decor=[['bench',-6,19,0]];s.freePlots=[{region:'home',seed:0,x:-6,z:18,crop:1,watered:1,dug:true}]
 const saved=JSON.stringify(s);assert.equal(clearTownGround(s),0);assert.equal(JSON.stringify(s),saved)
})
test('actual new market geometry is within its collision and every entrance stays reachable',()=>{
 const home=new T.Scene();home.scale.set(span,rise,span)
 const root=market(home);home.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(root),{x,z,halfWidth:w,halfDepth:d}=mileageShopSite
 // The contact shade is non-solid; the roof/foundation/merchandise must stay inside.
 const solids=root.children.filter(n=>n.name!=='contact-shade')
 const box=new T.Box3()
 for(const n of solids)box.union(new T.Box3().setFromObject(n))
 assert.ok(box.min.x>=x-w-.03&&box.max.x<=x+w+.03,JSON.stringify(box))
 assert.ok(box.min.z>=z-d-.03&&box.max.z<=z+d+.03,JSON.stringify(box))
 assert.ok(bounds.min.y>=-.03&&bounds.max.y>3)
 assert.ok(pass(mileageShopDoor.x,mileageShopDoor.z)&&nearMileageShop(mileageShopDoor.x,mileageShopDoor.z))
 assert.equal(atStore(mileageShopDoor.x,mileageShopDoor.z),undefined)
 assert.ok(!nearMileageShop(shops[0].door.x,shops[0].door.z))
 assertHomeRoute(shops[0].door,mileageShopDoor,'cafe to mileage shop')
 assertHomeRoute(mileageShopDoor,shops[0].door,'mileage shop to cafe')
})
