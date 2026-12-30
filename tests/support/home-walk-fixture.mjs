import assert from 'node:assert/strict'
import {advance,walkingGround} from '../../src/world/travel/journey.ts'
import {bufferedRoute,checkedStride} from '../../src/world/land/footpath.ts'
import {townBlocked} from '../../src/world/plaza/new-town.ts'
import {homeLots} from '../../src/world/talk/community.ts'
import {stageBlocked} from '../../src/world/plaza/concert.ts'
import {streetBlocked} from '../../src/world/plaza/high-street.ts'
import {barbecueBlocked} from '../../src/world/plaza/barbecue.ts'
import {stationBlocked} from '../../src/world/city/city.ts'
import {fishMarketBlocked} from '../../src/world/fishing/market/fish-market.ts'
import {fishingStoreBlocked} from '../../src/world/fishing/market/fishing-store.ts'
import {tailorBlocked} from '../../src/world/shops/tailor-shop.ts'
import {garageBlocked} from '../../src/world/vehicles/village-garage.ts'
import {nurseryBlocked} from '../../src/world/homes/boksul-yard.ts'
import {mailboxBlocked} from '../../src/world/mail/mailbox.ts'
import {bottaBlocked} from '../../src/world/residents/botta/botta-village.ts'
import {teaBlocked} from '../../src/world/residents/life/resident-ground.ts'

// Same static obstacles as scenery() + workshop.blocked() on a clean home
// island; no persisted user decor, fences, orchard, pets or live moving train.
const solids=[townBlocked,stageBlocked,streetBlocked,barbecueBlocked,stationBlocked,
 fishMarketBlocked,fishingStoreBlocked,tailorBlocked,garageBlocked,nurseryBlocked,bottaBlocked,teaBlocked]
export const blocked=(x,z)=>solids.some(f=>f(x,z))||mailboxBlocked(x,z,true)||
 homeLots.some(([u,v])=>Math.abs(x-u)<2.04&&Math.abs(z-v)<1.86)
export const pass=(x,z)=>walkingGround('home',0,x,z)!==null&&!blocked(x,z)
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
// Plan once, then exercise the actual manual step and checked auto-stride
// against exactly the same static collision map. Dynamic gates are tested
// separately in rail-crossing-walk.test.mjs.
export function assertHomeRoute(start,goal,label){
 assert.ok(pass(goal.x,goal.z),label+' clear entrance')
 const path=bufferedRoute(start,goal,pass)
 assert.deepEqual(path.at(-1),goal,label+' exact reachable destination')
 let manual=start
 for(const q of path){
  for(let step=0;gap(manual,q)>.045;step++){
   assert.ok(step<1500,label+' manual reached waypoint')
   const dx=q.x-manual.x,dz=q.z-manual.z,d=Math.hypot(dx,dz)
   const next=advance('home',0,manual.x,manual.z,dx/d,dz/d,Math.min(.28,d)/5.6,blocked)
   assert.ok(gap(manual,next)>.001,label+' no manual obstruction')
   manual=next
  }
 }
 let auto=start,steps=0
 while(path.length){
  assert.ok(steps++<1800,label+' auto reached destination')
  const next=checkedStride(auto,path,.28,pass)
  assert.ok(next,label+' auto avoids intervening obstacles')
  auto=next
 }
 assert.ok(gap(manual,goal)<.05&&gap(auto,goal)<.001,label+' both arrive')
}
