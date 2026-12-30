import test from 'node:test'
import assert from 'node:assert/strict'
import {homeSolid} from '../../src/world/homestead/sites.ts'
import {capeTreeBlocked} from '../../src/world/homestead/cape-trees.ts'
import {nearYardFence} from '../../src/world/homestead/yard-fence.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {publicPose,readPose} from '../../src/world/talk/pair.ts'
import {validLoose} from '../../src/world/pet-home/loose.ts'
import {isGame,meadows,planRoam} from '../../src/world/pet-home/roam.ts'
import {onFloor,petHouseSolid,petSpot,petSpots,toHouse} from '../../src/world/pet-home/spot.ts'
import {travelPetVisitors} from '../../src/world/pets/travel-pet-visitors.ts'

const ground=(x,z)=>walkingGround('home',0,x,z),taken=(x,z)=>homeSolid(x,z)||capeTreeBlocked(x,z),islets=[0,1,2,3]
const lawn=(x,z)=>taken(x,z)||nearYardFence(x,z,.5)?null:ground(x,z)
const pets=[0,1,2,3].map(place=>({place,kind:['shiba','sheep','cat','dragon'][place]}))

test('every islet has its pet house on free lawn, and it makes way for what is built there',()=>{
 for(const role of islets){
  const s=petSpot(role,ground,taken);assert.ok(s,'islet '+role)
  assert.ok(!homeSolid(s.x,s.z)&&petHouseSolid(s,s.x,s.z))
  const q=onFloor(s,1,2),back=toHouse(s,q.x,q.z);assert.ok(Math.abs(back.u-1)<1e-9&&Math.abs(back.v-2)<1e-9)
  const moved=petSpot(role,ground,(x,z)=>taken(x,z)||Math.hypot(x-s.x,z-s.z)<1)
  assert.ok(moved&&Math.hypot(moved.x-s.x,moved.z-s.z)>1)
  assert.ok(petSpots(role).some(p=>p.x===moved.x&&p.z===moved.z))
 }
})
test('loose pets play on open lawn, the same for every page',()=>{
 for(const role of islets){
  const s=petSpot(role,ground,taken),spots=meadows(s,lawn);assert.ok(spots.length>=2)
  for(const p of spots)assert.notEqual(lawn(p.x,p.z),null)
  const kinds=new Set()
  for(let block=0;block<60;block++){
   const a=planRoam(role,block,pets,s,spots);assert.deepEqual([...a],[...planRoam(role,block,pets,s,spots)])
   const places=new Map()
   for(const [place,e] of a){kinds.add(e.what);if(isGame(e))places.set(JSON.stringify(e.centre),[...(places.get(JSON.stringify(e.centre))??[]),place])}
   for(const [,who] of places)assert.ok(who.length<=4)
  }
  assert.ok(kinds.size>=5,'variety: '+[...kinds])
 }
})
test('friends hear that the pets are loose, and nothing else gets through',()=>{
 assert.ok(validLoose(1_800_000_000));for(const v of [0,-1,1.5,NaN,'1800000000',2e10])assert.ok(!validLoose(v))
 const pose={role:2,zone:'home',seed:0,x:1,y:0,z:2,yaw:0,wave:false,action:'',age:1}
 const sent=publicPose({...pose,loose:1_800_000_000},2);assert.equal(sent.loose,1_800_000_000)
 assert.equal(publicPose({...pose,loose:5},2).loose,undefined)
 const heard=sent;assert.equal(readPose(JSON.parse(JSON.stringify(heard)),0)?.loose,1_800_000_000)
 assert.equal(readPose({...heard,loose:5},0),null)
})
test('pets that run free at home do not also walk along with their owner',()=>{
 const owner={role:2,companionLooks:[0,0,0,0]}
 assert.ok(travelPetVisitors(owner,'').length>0)
 assert.deepEqual(travelPetVisitors({...owner,loose:1_800_000_000},''),[])
})
