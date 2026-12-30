import {test} from 'node:test'
import assert from 'node:assert/strict'
import {localSite,localSiteAt,rotatedFootprint,capePermission,wallet,changeWallet,withinSite} from '../../src/app/local-content-state.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {cost} from '../../src/world/construction/catalog.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {homePath,drySoil} from '../../src/world/plaza/placement.ts'
test('real offline settlement materials decrement and refund exactly, nothing minted when insufficient',()=>{
 const s=settlement(null);s.wood=15
 assert.equal(changeWallet(s,cost(4,0,0,15),-1),true);assert.deepEqual(wallet(s),cost(11,0,0,115))
 assert.equal(changeWallet(s,cost(0,2,0,0),-1),false)
 assert.equal(changeWallet(s,cost(4,0,0,15)),true);assert.deepEqual(wallet(s),cost(15,0,0,130))
})
test('site search refuses blocked terrain and places on validated actual home ground',()=>{
 assert.equal(localSite({floor:()=>0,blocked:()=>true},{x:0,z:0},2,2,'bad'),null)
 const p=localSite({floor:(x,z)=>walkingGround('home',0,x,z),blocked:(x,z)=>homePath(x,z,.2)||!drySoil('home',0,x,z,.18)},{x:0,z:0},2,2,'good')
 assert.ok(p);assert.ok(withinSite(p,p.x,p.z))
 for(const dx of [-1,0,1])for(const dz of [-1,0,1])assert.ok(Math.abs(p.y-walkingGround('home',0,p.x+dx,p.z+dz))<=.2)
})

test('direct placement keeps exact marked point, checks interior obstacles and conservatively rotated footprint',()=>{
 const flat={floor:()=>0,blocked:()=>false},point={x:4.25,z:-6.1}
 const q=localSiteAt(flat,point,3,2,'exact')
 assert.equal(q.x,point.x);assert.equal(q.z,point.z)
 assert.equal(localSiteAt({...flat,blocked:(x,z)=>Math.abs(x-point.x)<.2&&Math.abs(z-point.z)<.2},point,4.2,4.2,'blocked'),null)
 assert.equal(localSiteAt({...flat,floor:(x,z)=>x*.2},point,4,3,'slope'),null)
 const w=rotatedFootprint(4,2,Math.PI/4);assert.ok(Math.abs(w.w-3*Math.SQRT2)<1e-8&&Math.abs(w.d-w.w)<1e-8)
})
test('personal landscaping allows expanded actual own cape beyond legacy 150m, rejects other homes and public courtyard',()=>{
 // #68 moved the island. The former draft point is now outside private land.
 assert.equal(capePermission(3,'personal',183,-125),false)
 const point={x:214,z:-30},publicSpot={x:0,z:0}
 assert.equal(capePermission(3,'personal',point.x,point.z),true)
 assert.equal(capePermission(0,'personal',point.x,point.z),false)
 assert.equal(capePermission(0,'route',point.x,point.z),false)
 assert.equal(capePermission(3,'route',point.x,point.z),true)
 assert.equal(capePermission(3,'public',point.x,point.z),false)
 assert.equal(capePermission(3,'personal',publicSpot.x,publicSpot.z),false)
 assert.equal(capePermission(3,'public',publicSpot.x,publicSpot.z),true)
 const ground={floor:(x,z)=>walkingGround('home',0,x,z),blocked:(x,z)=>!capePermission(3,'personal',x,z)||homePath(x,z,.2)||!drySoil('home',0,x,z,.18)}
 const site=localSite(ground,point,1.8,1.5,'expanded-cape');assert.ok(site&&Math.abs(site.x)>150)
})