import test from 'node:test'
import assert from 'node:assert/strict'
import {cameraOffset,cameraView,insideBlock} from '../src/world/city/city-camera.ts'
import {cityBounds,cityBlocks,cityLake,cityStation,cityPlazaFountain,districtClear,cityStops,cityStory,CityTour,stopNear,districtAt} from '../src/world/city/city-district.ts'

test('the future city is as wide as an expedition island, with sea and station edges',()=>{
 const w=cityBounds.maxX-cityBounds.minX,d=cityBounds.maxZ-cityBounds.minZ
 assert.ok(w>=110&&d>=80,'walk area '+w+'x'+d)
 assert.ok(!districtClear(cityBounds.maxX+1,0)&&!districtClear(0,cityBounds.maxZ+1)&&!districtClear(0,cityBounds.minZ-1))
 assert.ok(!districtClear(cityStation.x,cityStation.z))
})
test('buildings, the lake and the plaza fountain are solid; their doorsteps are not',()=>{
 for(const b of cityBlocks){
  assert.ok(!districtClear(b.x,b.z),b.name)
  assert.ok(districtClear(b.x,b.z+b.d/2+.9),b.name+' doorstep')
 }
 assert.ok(!districtClear(cityLake.x,cityLake.z))
 assert.ok(!districtClear(cityPlazaFountain.x,cityPlazaFountain.z))
})
test('no two buildings overlap and each keeps a footpath around it',()=>{
 for(const [i,a] of cityBlocks.entries())for(const b of cityBlocks.slice(i+1)){
  const gapX=Math.abs(a.x-b.x)-(a.w+b.w)/2,gapZ=Math.abs(a.z-b.z)-(a.d+b.d)/2
  assert.ok(gapX>=1.6||gapZ>=1.6,a.name+' / '+b.name)
 }
})
test('there are several building kinds, not one block in many colours',()=>{
 const kinds=new Set(cityBlocks.map(b=>b.kind))
 for(const k of ['tower','office','apartment','shop','cafe','archive','dome'])assert.ok(kinds.has(k),k)
 assert.equal(new Set(cityBlocks.map(b=>b.name)).size,cityBlocks.length)
})
test('every story stop is reachable on open ground in a named district',()=>{
 for(const s of cityStops){
  assert.ok(districtClear(s.x,s.z),s.id)
  assert.ok(districtAt(s.x,s.z),s.id)
  assert.equal(stopNear(s.x+.5,s.z)?.id,s.id)
 }
 assert.equal(stopNear(0,0)?.id??null,null)
})
test('story keeps the island notebook shape: an intro and four resident voices',()=>{
 assert.ok(cityStory.intro.length>40)
 assert.equal(cityStory.voices.length,4)
 for(const [who,a,b] of cityStory.voices)assert.ok(who&&a&&b)
})
test('three map pieces from the districts complete the archive map, in any order, once',()=>{
 const tour=new CityTour()
 const archive=tour.talk('archive')
 assert.equal(archive.done,false);assert.match(archive.line,/3/)
 const first=tour.talk('garden')
 assert.equal(first.gained,true);assert.equal(tour.pieces(),1)
 assert.equal(tour.talk('garden').gained,false,'no double piece')
 assert.equal(tour.has('garden'),true);assert.equal(tour.has('market'),false)
 tour.talk('seaside');tour.talk('market')
 assert.equal(tour.pieces(),3)
 const end=tour.talk('archive')
 assert.equal(end.done,true);assert.equal(tour.complete(),true)
 assert.notEqual(tour.talk('archive').line,'',)
 assert.match(tour.goal(),/완성/)
})

test('the follow camera never sits inside a building',()=>{
 const hotel=cityBlocks.find(b=>b.name==='바다 호텔')
 assert.ok(insideBlock(hotel.x,hotel.z,hotel.h-1))
 assert.ok(!insideBlock(hotel.x,hotel.z,hotel.h+3),'above the roof is open')
 for(let x=-58;x<=58;x+=1.5)for(let z=-35;z<=48;z+=1.5){
  if(!districtClear(x,z))continue
  const v=cameraView(x,z)
  assert.ok(!insideBlock(x+v.dx,z+v.dz,v.dy,.6),x+','+z)
 }
 assert.equal(cameraOffset(0,-34),1,'open plaza keeps the full view')
})
