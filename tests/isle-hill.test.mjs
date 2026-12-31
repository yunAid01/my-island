import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,walkingGround} from '../src/world/travel/journey.ts'
import {highlandBlocked} from '../src/world/homestead/highland.ts'
import {hillLot,yardMiddle} from '../src/world/homestead/sites.ts'
import {highlandLevel} from '../src/world/homestead/hill-steps.ts'
import {decode,grid} from '../src/world/build/pieces.ts'
import {buildSite} from '../src/world/build/site.ts'
import {snap,tryPiece} from '../src/world/build/rules.ts'
import {nearestPier} from '../src/world/build/shoreline.ts'
import {petHouseCode} from '../src/world/build/kinds.ts'
import {backYard,nearWay,onPlot} from '../src/world/build/plots.ts'
import {buildSession} from '../src/world/build/session.ts'
import {firstSave} from '../server/four-worlds/save.js'
import {validProfile} from '../server/profile-state.js'

const wall=7,piece=(x,z,turn=0)=>({code:wall,tint:0,x,z,turn})
import {selectHillHamlet} from '../src/world/residents/club/hill-hamlet.ts'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {onIslet,othersGround} from '../src/world/farming/home-beds.ts'
import {clearTownGround,townBlocked} from '../src/world/plaza/new-town.ts'
test('the fifth member builds in the yard on the hill, and only there',()=>{
 const p=firstSave(hillLot),world={role:hillLot,ground:(x,z)=>ground('home',0,x,z),blocked:()=>false,people:[{x:40,z:-130.6}]}
 const s=buildSession({read:()=>p.home.build??'',write:t=>{p.home.build=t},yard:()=>[],home:()=>p.home,world:()=>world}),m=yardMiddle(hillLot)
 const spot={x:m.x+5,z:m.z+2}
 assert.equal(s.add([piece(spot.x,spot.z)]).error,'')
 assert.ok(Math.abs(s.site().standing[0].y-highlandLevel)<.05,'it stands on the hill')
 assert.match(s.add([piece(m.x+30,m.z)]).error,/마당/)
 assert.equal(s.add([piece(32,-144.6),piece(24,-131.5),piece(58,-133),piece(45,-160),piece(30,-115),piece(66,-140)]).error,'','from the sea stairs to the headland, and where the courts were')
 assert.match(s.add([piece(14,-131)]).error,/마당/,'the way to the sea stairs is everybody\'s')
 assert.match(s.add([piece(75.5,-135.5)]).error,/마당|길/,'and so is the bridge to the lighthouse')
 assert.match(s.add([piece(40,-130)]).error,/길/,'the way to the door stays open')
 assert.match(s.add([piece(74.2,-120)]).error,/길|마당/,'and so does the road to the lighthouse')
 assert.equal(s.add([piece(51.8,-141.6),piece(53,-120),piece(66,-124)]).error,'','where old roads ran is part of the yard now')
 const [back]=decode(hillLot,p.home.build)
 assert.ok(Math.hypot(back.x-spot.x,back.z-spot.z)<.04)
 assert.ok(validProfile(p,hillLot%2),'each world keeps it with the rest of the save')
 assert.ok(!onPlot(0,spot.x,spot.z))
 assert.equal(s.add([piece(48,-192),piece(60,-190),piece(52,-180)]).error,'','the low land behind the cliff is the back yard')
 assert.ok(s.site().standing.slice(-3).every(p=>p.y<3),'its walls stand on the low ground')
 for(const [x,z] of [[36.4,-169],[38.4,-176],[44,-183.5],[30,-165.4]])assert.ok(nearWay(hillLot,x,z,1.1),'the path stays open to everybody')
 for(const z of [-106,-107.25,-109])assert.ok(walkingGround('home',0,44,z)!==null&&nearWay(hillLot,44,z,.9),'one walks in from the main road')
 for(const x of [40,48])assert.ok(highlandBlocked(x,-107.25),'the fence beside the gate is closed')
 assert.match(s.add([piece(44,-183.5)]).error,/길/)
 const deck=(x,z)=>{const q=snap(hillLot,s.site(),grid(hillLot,{...piece(x,z),code:320}));return tryPiece(s.site(),world,q).error?undefined:q}
 assert.ok(nearestPier(backYard,deck),'a fishing deck finds the beach of the back yard')
 assert.ok(!onPlot(hillLot,16,-160)&&!onPlot(hillLot,-20,-190),'the stairs, the pier and the baths are no part of it')
 assert.ok(decode(hillLot,p.home.build).some(q=>q.z<-190),'the save reaches that far');assert.ok(backYard.back>-219)
})
test('a member on the hill digs real beds in the whole yard, and coming back keeps them',()=>{
 setWestStationLayout(true);selectHillHamlet(5)
 try{
  const s=firstSave(hillLot).home,room=(x,z)=>canTill(s,'home',0,{x,z},townBlocked)
  assert.ok(room(33,-144)&&room(48,-144)&&room(45,-159)&&room(30,-117),'by the house, out on the headland and in front')
  assert.ok(!room(39,-138)&&!room(39,-129)&&!room(74.2,-126),'never in the house, on its path or on the road')
  s.freePlots=[[33,-144],[48,-144],[45,-159]].map(([x,z])=>({region:'home',seed:0,x,z,crop:1,watered:3,dug:true}))
  const before=structuredClone(s.freePlots)
  assert.equal(clearTownGround(s),0);assert.deepEqual(s.freePlots,before)
  assert.ok(before.every(onIslet));assert.ok(othersGround(0,5,45,-159)&&!othersGround(hillLot,5,45,-159))
  selectHillHamlet(4);assert.ok(!room(33,-144),'where 태영 is a resident the yard stays his')
 }finally{selectHillHamlet(0);setWestStationLayout(false)}
})
test('up on the hill one builds as high as anywhere, and the pet house can be taken in hand',()=>{
 const floor=(x,z)=>ground('home',0,x,z),w={role:hillLot,ground:floor,blocked:()=>false,people:[]},site=buildSite(floor)
 assert.equal(tryPiece(site,w,{code:petHouseCode,tint:0,x:32.3,z:-136,turn:0}).error,'')
 let floors=0;for(;floors<9;floors++){const p=piece(30,-115);if(tryPiece(site,w,p).error)break;site.put(p)}
 const low=buildSite(()=>0);let same=0;for(;same<9;same++){const p=piece(0,0);if(low.fit(p).error)break;low.put(p)}
 assert.ok(floors>3);assert.equal(floors,same)
})
