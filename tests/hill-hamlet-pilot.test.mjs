import test from 'node:test'
import assert from 'node:assert/strict'
import {hillHamletHomes,hillHamletMode,selectHillHamlet,hillHousePlan,hillHamletConflicts,hillHamletSolid,hillResidentVisible,hamletLanes,hillFarm} from '../src/world/residents/club/hill-hamlet.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {clubHomes,currentClubHomes,clubBlocked,nearClubHome} from '../src/world/residents/club/homes.ts'
import {clubAt,clubStay} from '../src/world/residents/club/days.ts'
import {cottageKey} from '../src/world/homes/indoor-presence.ts'
import {clearTownGround,townBlocked} from '../src/world/plaza/new-town.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {wanderPass} from '../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../src/world/residents/life/resident-rail.ts'
import {route} from '../src/world/land/footpath.ts'
import {selectGuestStorage,storageKey} from '../src/render/online/island-storage.ts'
test('local solo layout flag isolates save storage, existing player houses and NPC identities unchanged by default',()=>{
 assert.equal(hillHamletMode(),0)
 const before=structuredClone(mainHomes)
 const legacy=structuredClone(clubHomes)
 const original=globalThis.location
 try{
  globalThis.location={hostname:'my-island.test',search:'?hillHamlet=5'}
  selectGuestStorage(-1);assert.equal(hillHamletMode(),0);assert.equal(storageKey('save'),'save')
  globalThis.location={hostname:'127.0.0.1',search:'?hillHamlet=5'}
  selectGuestStorage(0);assert.equal(hillHamletMode(),0);assert.equal(storageKey('save'),'save')
  selectGuestStorage(-1);assert.equal(hillHamletMode(),5);assert.equal(storageKey('save'),'kkuik.pilot.hill-hamlet.5.save')
  assert.equal(nearClubHome(40,-131.69),undefined,'not an authenticated fifth player door')
  assert.equal(hillResidentVisible('taeyoung',5),false)
  assert.equal(hillResidentVisible('taeyoung',4),true)
  assert.equal(hillResidentVisible('beomjin',5,['beomjin']),false,'later trusted presence may suppress duplicates')
  const a=hillHousePlan(4),b=hillHousePlan(5)
  assert.deepEqual(a.map(h=>[h.id,h.x,h.z,h.door]),b.map(h=>[h.id,h.x,h.z,h.door]))
  assert.equal(b[0].seat,4);assert.equal(b[0].occupancy,'future-member')
  assert.equal(a[0].occupancy,'npc');assert.equal(a[0].seat,null)
  assert.deepEqual(mainHomes,before)
  assert.deepEqual(clubHomes,legacy)
 }finally{globalThis.location=original;selectGuestStorage(-1)}
 assert.deepEqual(currentClubHomes(),clubHomes);assert.equal(hillHamletMode(),0)
})
test('annotated northeast and south-central homes are dry, reached through actual collision, and old NPC houses do not duplicate',()=>{
 selectHillHamlet(4)
 try{
  for(const h of hillHamletHomes){
   assert.equal(currentClubHomes().filter(p=>p.id===h.id).length,1)
   assert.equal(nearClubHome(h.door.x,h.door.z)?.id,h.id)
   assert.ok(cottageKey(h.id));assert.ok(clubBlocked(h.x,h.z)&&!townBlocked(h.door.x,h.door.z))
   for(let x=h.x-h.half;x<h.x+h.half;x+=.25)for(let z=h.z-h.back;z<h.z+h.front;z+=.25)assert.equal(walkingGround('home',0,x,z),6.9)
   const r=route({x:16,z:-104},h.door,wanderPass,.12)
   assert.deepEqual(r.at(-1),h.door)
   const old=clubHomes.find(p=>p.id===h.id);assert.ok(!clubBlocked(old.x,old.z),'vacated house is green open space')
   const seen=new Set();let previous
   for(let t=0;t<6*clubStay;t+=.2){
    const p=clubAt(h.id,t);assert.ok(wanderPass(p.x,p.z)&&residentCanRest(p.x,p.z))
    if(previous)assert.ok(Math.hypot(p.x-previous.x,p.z-previous.z)<.65)
    if(!p.speed)seen.add(p.stop)
    previous=p
   }
   assert.equal(seen.size,3)
  }
  for(const lane of hamletLanes)for(let i=1;i<lane.length;i++){
   const [a,b]=lane[i-1],[x,z]=lane[i],l=Math.hypot(x-a,z-b)
   for(let j=0;j<=l*10;j++)for(const s of [-.85,0,.85]){
    const t=j/(l*10),u=a+(x-a)*t+s*(z-b)/l,v=b+(z-b)*t+s*(x-a)/l
    assert.equal(walkingGround('home',0,u,v),6.9);assert.equal(townBlocked(u,v),false)
   }
  }
  for(let x=hillFarm.x-hillFarm.half;x<hillFarm.x+hillFarm.half;x+=.25)for(let z=hillFarm.z-hillFarm.half;z<hillFarm.z+hillFarm.half;z+=.25){
   assert.equal(walkingGround('home',0,x,z),6.9);assert.equal(hillHamletSolid(x,z),false)
  }
  for(let x=11.2;x<=21.2;x+=.4)for(let z=-168;z<=-138;z+=.4)assert.equal(hillHamletSolid(x,z),false)
 }finally{selectHillHamlet(0)}
})
test('future activation preflight reports exact owned items and crops without modifying anything',()=>{
 const fixture={decor:[[0],[1,40,-136,0],[2,-119,54.6,0]],freePlots:[{region:'home',x:32,z:-135,crop:1,watered:3},{region:'sky',x:32,z:-136,crop:2},{region:'home',x:0,z:-100,crop:1}]}
 const before=structuredClone(fixture),conflict=hillHamletConflicts(fixture)
 assert.deepEqual(conflict,{ok:false,decor:[1],freePlots:[0,2]})
 assert.deepEqual(fixture,before)
 assert.deepEqual(hillHamletConflicts({decor:[[1,-119,54.6,0]],freePlots:[]}),{ok:true,decor:[],freePlots:[]})
})
test('ground the moved yard took later never locks a save out; its things go back to the bag',()=>{
 const s={decor:[['fishtub',45,-146,0],['fishtub',22,-129,0],['fishtub',-30,-126,0]],freePlots:[{region:'home',seed:0,x:36,z:-147,crop:1}],seeds:[0,0,0]}
 assert.ok(hillHamletConflicts(s).ok)
 // The vacated front of the yard is open land again and must not be refused either.
 assert.ok(hillHamletConflicts({decor:[['fishtub',45,-123,0]],freePlots:[]}).ok)
 selectHillHamlet(4)
 try{assert.equal(clearTownGround(s),4,'the new park clears its lawn too');assert.deepEqual([s.decor,s.freePlots,s.seeds],[[['fishtub'],['fishtub'],['fishtub']],[],[0,1,0]])}finally{selectHillHamlet(0)}
})
