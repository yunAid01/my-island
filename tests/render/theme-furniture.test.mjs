import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Mesh} from 'three'
import {applianceModel,animateAppliance} from '../../src/render/homes/appliances.ts'
import {themeUses,themeBuilds} from '../../src/render/homes/theme-furniture.ts'
import {indoorPlay} from '../../src/render/room/indoor-play.ts'
import {furnishings} from '../../src/world/furniture/furniture.ts'
import {furnitureThemes,themeFurniture,themeStart} from '../../src/world/homes/theme-furniture.ts'
import {furnitureKinds,validFurnitureRooms} from '../../src/world/furniture/furniture-stock.js'
import {islandSets} from '../../src/render/furniture-sets/index.ts'
await islandSets

test('themed furniture is appended, named once, and accepted by the shared save rules',()=>{
 assert.equal(themeStart+themeFurniture.length,furnishings.length)
 assert.equal(furnitureKinds,furnishings.length)
 assert.equal(new Set(furnishings.map(f=>f.name)).size,furnishings.length)
 assert.equal(themeUses.length,themeFurniture.length);assert.equal(themeBuilds.length,themeFurniture.length)
 assert.equal(furnitureThemes[0].from,0);assert.equal(furnitureThemes.at(-1).to,furnishings.length)
 furnitureThemes.slice(1).forEach((t,i)=>assert.equal(t.from,furnitureThemes[i].to))
 const last=furnishings.length-1,rooms={'0.0':[{index:last,x:0,z:0,turn:0}]}
 assert.ok(validFurnitureRooms(rooms,[last]));assert.ok(!validFurnitureRooms(rooms,[]))
 assert.ok(!validFurnitureRooms({'0.0':[{index:last+1,x:0,z:0,turn:0}]},[last+1]))
})
test('each themed piece stands on the floor inside its footprint and moves without breaking',()=>{
 for(const [i,item] of themeFurniture.entries()){
  const index=themeStart+i,model=applianceModel(new Group(),index)
  model.updateMatrixWorld(true)
  const b=new Box3()
  model.traverse(o=>{if(o instanceof Mesh&&o.visible)b.expandByObject(o)})
  assert.ok(Math.abs(b.min.y)<.05,item.name+' floor '+b.min.y)
  assert.ok(Math.max(-b.min.x,b.max.x)<=item.w/2+.02,item.name+' width '+b.max.x)
  assert.ok(Math.max(-b.min.z,b.max.z)<=item.d/2+.02,item.name+' depth '+b.max.z+' '+b.min.z)
  for(let f=0;f<60;f++){
   animateAppliance(model,index,f<30,f/30,1/30);model.updateMatrixWorld(true)
   model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),item.name))
  }
  const seat=themeUses[i].seat
  if(seat)assert.ok(seat.y>.1&&seat.y<b.max.y&&Math.abs(seat.forward)<item.d/2,item.name+' seat')
 }
})
test('reading lamps light themselves in the evening and the switch turns them off',()=>{
 let evening=false
 const play=indoorPlay(()=>{},undefined,()=>evening),lamp=themeStart+6,piece={index:lamp,x:0,z:0,turn:0}
 assert.match(play.label(lamp,0),/켜기/)
 evening=true;assert.match(play.label(lamp,0),/끄기/)
 play.use(piece,new Group(),0);assert.match(play.label(lamp,0),/켜기/)
})
