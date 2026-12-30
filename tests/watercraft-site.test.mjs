import test from 'node:test'
import assert from 'node:assert/strict'
import {clubBerths,clubDock} from '../src/world/boats/watercraft-site.ts'
import {berths} from '../src/world/harbor/marina.ts'
import {waterparkDeck} from '../src/world/waterpark/waterpark.ts'
const half={raft:[1.9,2.1],motorboat:[1.2,3],yacht:[1.4,4.1],banana:[.95,5.2]}
test('club boats float clear of travel ships, the waterpark deck and each other',()=>{
 const boxes=Object.entries(clubBerths).map(([id,b])=>({id,...b,w:half[id][0],l:half[id][1]}))
 assert.ok(clubDock.z-clubDock.depth/2>waterparkDeck.front)
 for(const b of boxes){
  assert.ok(b.z-b.l>waterparkDeck.front&&b.x-b.w>=clubDock.left&&b.x+b.w<=clubDock.right+.3,b.id)
  for(const ship of berths)assert.ok(Math.abs(ship.x-b.x)>4.41+b.w||Math.abs(ship.z-b.z)>2.84+b.l,b.id+' and '+ship.id)
  for(const o of boxes)if(o!==b)assert.ok(Math.abs(o.x-b.x)>o.w+b.w,b.id+' and '+o.id)
 }
})
