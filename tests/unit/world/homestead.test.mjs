import test from 'node:test'
import assert from 'node:assert/strict'
import {toSaved,toWorld} from '../../../src/world/homestead/isle-frame.ts'
import {capeGap,capes} from '../../../src/world/homestead/capes.ts'
import {capeTrees,capeTreeBlocked} from '../../../src/world/homestead/cape-trees.ts'
import {homeSites,nearHomePlot} from '../../../src/world/homestead/sites.ts'
import {homeRoads,nearHomeRoad} from '../../../src/world/homestead/roads.ts'
import {stops} from '../../../src/world/island-rail/stops.ts'
import {railAt,railLength} from '../../../src/world/island-rail/line.ts'
import {inTunnel} from '../../../src/world/island-rail/grade.ts'
import {homeHeight} from '../../../src/world/homes/home.ts'
import {span} from '../../../src/world/harbor/harbor.ts'
import {walkingGround} from '../../../src/world/travel/journey.ts'
import {freeGround} from '../../../src/world/plaza/village-decor.ts'
import {clearTownGround} from '../../../src/world/plaza/new-town.ts'

test('four homes stand on their own shore, and no two shores are alike',()=>{
 const outlines=capes.map(c=>Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12;let r=8
  while(r<90&&capeGap(c.x+r*Math.cos(a),c.z+r*Math.sin(a))>0)r+=.5
  return r
 }))
 outlines.forEach((a,i)=>{
  assert.ok(Math.max(...a)-Math.min(...a)>8,'shore '+i+' has bays and headlands')
  outlines.slice(i+1).forEach(b=>assert.ok(a.reduce((sum,r,k)=>sum+Math.abs(r-b[k]),0)/24>3))
 })
 // The sea around the island is deep, so no surf runs out to the horizon.
 for(let v=-160;v<=160;v+=2)for(const s of [-1,1])assert.ok(homeHeight(s*315/span,v/span)<-1.05)
})
test('plots are level lawn, roads lead to every door and trees leave both free',()=>{
 for(const h of homeSites)for(let x=h.x-22;x<=h.x+22;x++)for(let z=h.z-22;z<=h.z+22;z++)if(nearHomePlot(x,z))assert.ok(homeHeight(x/span,z/span)>-.06,'sand under a plot '+x+','+z)
 for(const road of homeRoads)for(const [x,z] of road)assert.notEqual(walkingGround('home',0,x,z),null)
 for(const t of capeTrees){assert.ok(!nearHomeRoad(t.x,t.z,1.8)&&capeTreeBlocked(t.x,t.z));assert.ok(homeHeight(t.x/span,t.z/span)>-.17,'tree on sand '+t.x+','+t.z)}
})
test('what stood where the railway, stops and homes are now returns to its owner',()=>{
 const at=[...stops,...homeSites,...Array.from({length:20},(_,i)=>railAt(i*railLength/20)).filter(p=>!inTunnel(p.z)),{x:0,z:-23.4}]
 const saved=at.map(p=>toSaved(p.x,p.z)??p)
 const s={decor:[...saved.map((p,i)=>[i%4+1,p.x,p.z,0]),[3,30,-20,0]],freePlots:saved.map(p=>({region:'home',x:p.x,z:p.z,crop:0})),seeds:[2,0,0]}
 assert.equal(clearTownGround(s),at.length*2)
 assert.deepEqual(s.decor,[...at.map((_,i)=>[i%4+1]),[3,30,-20,0]])
 assert.deepEqual([s.freePlots.length,s.seeds[0]],[0,2+at.length])
})
test('nothing a player owns is left under the new straits or where friends cannot see it',()=>{
 let sunk=0
 // Saves keep the numbers of the first layout; the ground is where each home lies now.
 for(let x=-186;x<=210;x+=3)for(let z=-150;z<=150;z+=3){
  const at=toWorld(x,z)
  const s={decor:[['bench',x,z,0]],freePlots:[{region:'home',x,z,crop:1}],seeds:[0,0,0]},y=walkingGround('home',0,at.x,at.z)
  clearTownGround(s)
  assert.equal(s.decor[0].length,freeGround(at.x,at.z)?4:1,x+','+z)
  if(y===null||y<-.4){sunk++;assert.deepEqual([s.freePlots.length,s.seeds[1]],[0,1],x+','+z)}
 }
 assert.ok(sunk>100)
})
