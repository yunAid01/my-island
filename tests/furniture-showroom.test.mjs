import test from 'node:test'
import assert from 'node:assert/strict'
import {showroomBounds,showroomClear,showroomDisplay,showroomEntry,showroomSlots,showroomTarget} from '../src/world/furniture/furniture-showroom.ts'
import {furnishings,buyFurniture} from '../src/world/furniture/furniture.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'
import {sameRoom} from '../src/world/homes/indoor-presence.ts'

test('a real aisle reaches six separate display stands and clerk, without walking through furniture',()=>{
 const now=Date.UTC(2026,11,25),stock=showroomDisplay(now)
 assert.ok(showroomClear(showroomEntry.x,showroomEntry.z))
 assert.equal(showroomTarget(showroomEntry.x,showroomEntry.z,stock),undefined)
 for(const s of showroomSlots){
  assert.equal(showroomClear(s.x,s.z),false)
  assert.deepEqual(showroomTarget(Math.sign(s.x)*showroomBounds.x,s.z,stock),{kind:'display',slot:s.slot,index:stock[s.slot]})
  assert.ok(furnishings[stock[s.slot]])
 }
 assert.deepEqual(showroomTarget(0,-2.1,stock),{kind:'catalog'})
 assert.equal(showroomTarget(0,.25,stock),undefined)
 assert.equal(showroomTarget(NaN,0,stock),undefined)
 assert.equal(showroomTarget(4,0,stock),undefined)
})
test('physical display selects the same immutable SKU and independent wallet ownership',()=>{
 const now=Date.UTC(2026,11,25),display=showroomDisplay(now),target=showroomTarget(-1.5,-2.14,display)
 assert.equal(target.kind,'display')
 const a=settlement(null),b=settlement(null)
 a.miles=b.miles=1000
 assert.equal(buyFurniture(a,target.index,now),'')
 assert.deepEqual(a.furniture,[target.index])
 assert.equal(b.furniture,undefined)
 assert.equal(b.miles,1000)
 assert.equal(buyFurniture(b,target.index,now),'')
 assert.deepEqual(a.furniture,b.furniture)
})
test('a showroom visit is a distinct public room without changing any house or inventory state',()=>{
 const pose={role:0,zone:'room',room:'furniture-store',seed:0,x:1,y:0,z:0,yaw:0,wave:false,action:'',age:0}
 const p=readPose(JSON.parse(JSON.stringify(publicPose(pose))),1)
 assert.ok(sameRoom(p,'furniture-store'))
 assert.ok(!sameRoom(p,'fishing-store'))
 assert.ok(!sameRoom(p,'house:0'))
})
