import test from 'node:test'
import assert from 'node:assert/strict'
import {capeAt,capeShifts,firstCape} from '../../../src/world/homestead/capes.ts'
import {homeSites} from '../../../src/world/homestead/sites.ts'
import {savedIn,toSaved,toWorld,worldIn} from '../../../src/world/homestead/isle-frame.ts'
import {homeHeight} from '../../../src/world/homes/home.ts'
import {span} from '../../../src/world/land/scale.ts'
import {blocksDecor,canDecorate,freeGround,validDecor} from '../../../src/world/plaza/village-decor.ts'
import {validFreePlots} from '../../../src/world/farming/free-farm-save.js'
import {canTill,expandFree,tendFree} from '../../../src/world/farming/free-farm.ts'
import {commonFarmObstacle,coversBed} from '../../../src/world/farming/common-farm-obstacle.ts'
import {clearTownGround} from '../../../src/world/plaza/new-town.ts'
import {readSpot} from '../../../src/world/talk/resume.ts'
import {settlement} from '../../../src/world/land/settlement.ts'

// Ornaments, beds and people as saves held them before the homes moved out:
// places round each house in the numbers of the old layout.
const oldHouses=[[-148,93.6],[147,93.6],[-149,-101],[174,-68]]
const benches=[[-136,88],[135,88],[-137,-107],[158,-76]]
const old=oldHouses.map(([x,z],i)=>({bench:[...benches[i],1],bed:{x:Math.round((x+(x<0?-15:15))/3)*3,z:Math.round((z+3)/3)*3}}))
const save=()=>({...settlement(null),can:true,miles:500,seeds:[3,0,0,0],decor:old.map(o=>['bench',...o.bench]),freePlots:old.map(o=>({region:'home',seed:0,...o.bed,crop:1,watered:-1,dug:true}))})
test('an old save keeps every number, and each piece stands on its own home island',()=>{
 const s=save(),before=JSON.stringify([s.decor,s.freePlots])
 assert.ok(validDecor(s.decor)&&validFreePlots(s.freePlots))
 // Opening the island tidies misplaced things. Twice must change nothing.
 assert.equal(clearTownGround(s)+clearTownGround(s),0,JSON.stringify(s.decor))
 assert.equal(JSON.stringify([s.decor,s.freePlots]),before)
 old.forEach((o,i)=>{
  const [x,z]=o.bench,at=toWorld(x,z),[a,b]=oldHouses[i],h=homeSites[i]
  assert.equal(capeAt(at.x,at.z),i)
  // Same step from the front door as before.
  assert.ok(Math.abs(at.x-h.x-(x-a))<.2&&Math.abs(at.z-h.z-(z-b))<.2,i+' '+[at.x-h.x,x-a,at.z-h.z,z-b])
  assert.ok(freeGround(at.x,at.z)&&blocksDecor(s.decor,at.x,at.z)&&!blocksDecor(s.decor,x,z))
  const bed=toWorld(o.bed.x,o.bed.z)
  assert.ok(coversBed(s.freePlots,'home',0,bed.x,bed.z)&&!coversBed(s.freePlots,'home',0,o.bed.x,o.bed.z))
  assert.ok(commonFarmObstacle([s],'home',0)(bed.x,bed.z))
 })
})
test('crops go on growing, and beds widen and refuse obstacles where they now lie',()=>{
 const s=save(),p=old[0].bed
 assert.ok(tendFree(s,'home',0,p,'water',0,1000)&&tendFree(s,'home',0,p,'harvest',0,9e8))
 const at=toWorld(p.x,p.z),asked=[]
 assert.ok(expandFree(s,'home',0,p,'west',(x,z)=>{asked.push([x,z]);return false}))
 assert.ok(asked.every(([x,z])=>Math.hypot(x-at.x,z-at.z)<6))
 assert.ok(!canTill(save(),'home',0,{x:p.x,z:p.z+6},()=>true))
 assert.equal(canDecorate({miles:0,decor:[['bench']]},0,old[0].bench,[],[toWorld(...old[0].bench)]),'누군가 있는 자리야. 한 칸만 더 옮겨 봐.')
})
test('dry land has one saved place and one place in the world; open water where homes were has none',()=>{
 const taken=new Set()
 for(let x=-306;x<=306;x+=3)for(let z=-210;z<=207;z+=3){
  if(homeHeight(x/span,z/span)<-.6)continue
  const s=toSaved(x,z);assert.ok(s,x+','+z)
  assert.deepEqual(toWorld(s.x,s.z),{x,z});assert.ok(!taken.has(s.x+','+s.z));taken.add(s.x+','+s.z)
  if(capeAt(x,z)<0)assert.equal(s.x,x)
 }
 for(const [x,z] of oldHouses){assert.ok(firstCape(x,z)>=0);if(capeAt(x,z)<0)assert.equal(toSaved(x,z),undefined)}
 for(const shift of capeShifts)assert.ok(shift.every(v=>v%3===0),'beds keep to the grid')
 assert.deepEqual([worldIn('lava',{x:-148,z:94}),savedIn('ice',{x:-148,z:94})],[{x:-148,z:94},{x:-148,z:94}])
})
test('whoever slept by an old house wakes beside it, once',()=>{
 oldHouses.forEach(([x,z],i)=>{
  const spot=readSpot({zone:'home',seed:0,x,z:z+15,yaw:0})
  assert.equal(capeAt(spot.x,spot.z),i)
  assert.deepEqual(readSpot(spot),spot)
 })
})
