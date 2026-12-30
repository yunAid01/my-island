import test from 'node:test'
import assert from 'node:assert/strict'
import {canPlace,furnishings,furnitureBlocks,nearestPiece,roomPieces,roomStep,withinRoom} from '../src/world/furniture/furniture.ts'
import {validFurnitureRooms} from '../src/world/furniture/furniture-stock.js'
import {packRoom,readVisit,unpackRoom} from '../src/world/homes/house-visit.ts'
import {roomDecor} from '../src/world/homes/room-decor.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'

const plan=housePlan(3)
test('quarter turns block exactly the ground they always did',()=>{
 for(const index of [0,1,4,6,7])for(const turn of [0,1,2,3]){
  const p={index,x:1.5,z:-.5,turn},{w,d}=furnishings[index]
  for(let x=-2;x<5;x+=.25)for(let z=-4;z<3;z+=.25)
   assert.equal(furnitureBlocks([p],x,z),Math.abs(p.x-x)<.43+(turn%2?d:w)/2&&Math.abs(p.z-z)<.43+(turn%2?w:d)/2,JSON.stringify({p,x,z}))
 }
})
test('a slanted piece covers its own shape, not the square around it',()=>{
 const sofa={index:0,x:0,z:0,turn:.5}
 assert.equal(furnitureBlocks([sofa],0,0),true)
 // Along the sofa and across it, at the same distance from its middle.
 assert.equal(furnitureBlocks([sofa],1,-1),true);assert.equal(furnitureBlocks([sofa],1,1),false)
 assert.equal(nearestPiece([sofa],1,1),sofa)
})
test('steps are fine, walls stop a piece and damage is refused',()=>{
 const p=roomStep({index:3,x:.4321,z:-1.777,turn:-.26})
 assert.ok(Number.isInteger(p.x*16)&&Number.isInteger(p.turn*32)&&p.turn>=0&&p.turn<4)
 for(const turn of [0,.40625,1,3.5]){
  const far=withinRoom(plan,{index:0,x:99,z:-99,turn})
  assert.equal(far.x*16%1,0);assert.ok(far.x<plan.width/2&&far.z>-plan.depth/2)
 }
 for(const bad of [{x:.01},{turn:4},{turn:-1},{turn:.01},{turn:'1'},{x:NaN}]){
  const q={index:3,x:0,z:0,turn:0,...bad}
  assert.equal(canPlace(plan,[],q),false);assert.equal(validFurnitureRooms({'0.0':[q]},[3]),false)
 }
 assert.equal(validFurnitureRooms({'0.0':[p]},[3]),true)
})
test('a free place survives a visit, and an older half metre letter still reads',()=>{
 let at
 for(let x=-5;x<5&&!at;x+=.0625){const p={index:3,x,z:1.1875,turn:.71875};if(x%.5&&canPlace(plan,[],p))at=p}
 assert.ok(at);assert.deepEqual(roomPieces([at],plan,[3]),[at])
 const design={...roomDecor(null,0),desk:1,pieces:[at]},mail=packRoom('a',3,0,design)
 assert.deepEqual(unpackRoom(readVisit(JSON.parse(JSON.stringify(mail)))).pieces,[at])
 const {fine,...old}=mail,whole={...at,x:Math.round(at.x*2)/2,z:1,turn:1}
 assert.equal(fine,1)
 if(canPlace(plan,[],whole))assert.deepEqual(unpackRoom(readVisit({...old,pieces:[3,whole.x*2,2,1]})).pieces,[whole])
})
