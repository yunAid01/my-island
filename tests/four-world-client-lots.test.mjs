import test from 'node:test'
import assert from 'node:assert/strict'
import {fourWorlds,memberNames,seatsOf} from '../src/world/accounts/four-worlds.js'
import {selectGuestStorage,seatNames,seatRole,storageKey,worldNames,legacyHouseRole} from '../src/render/online/island-storage.ts'
import {atHomeDoor,mainHomes} from '../src/world/homes/main-homes.ts'
import {allMailPosts,mailboxAt} from '../src/world/mail/mailbox.ts'
import {houseKey} from '../src/world/homes/indoor-presence.ts'
import {hasYard,yardCell,yardLevel} from '../src/world/homes/yard.ts'
import {hillHamletMode} from '../src/world/residents/club/hill-hamlet.ts'
import {isSeat,ownPortrait,characterSeat,otherHousehold} from '../src/world/homes/house-lots.ts'
import {isRole,readPose} from '../src/world/talk/pair.ts'
import {siruOwner,travelPetVisitors} from '../src/world/pets/travel-pet-visitors.ts'
import {walkingGround,landing} from '../src/world/travel/journey.ts'
import {startSpot,enrolMembers,memberLine} from '../src/app/session/member-island.ts'
import {worldResidentVisible,validatedWorldRoster} from '../src/world/residents/club/world-roster.ts'
import {avatarRoster} from '../src/render/people/avatar-roster.ts'
import {avatarChoices} from '../src/render/people/player-avatar.ts'
const device=()=>{const rows=new Map();return {rows,getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,String(v))}}
const every=Object.entries(fourWorlds).flatMap(([world,{members}])=>members.map((account,role)=>({world,account,role,seats:members.length})))
test.beforeEach(()=>{globalThis.localStorage=device()})
test.after(()=>{delete globalThis.localStorage})

test('each of the fifteen seats lives on the lot with its own number, name, door, yard and mailbox',()=>{
 assert.equal(every.length,15)
 for(const {world,account,role,seats} of every){
  selectGuestStorage(role,world)
  const at=world+'/'+account
  assert.deepEqual(worldNames,fourWorlds[world].members.map(id=>memberNames[id]),at)
  assert.equal(seatRole(role%2),role,at);assert.equal(legacyHouseRole(role%2),role,at)
  assert.equal(seatNames()[role%2],memberNames[account],at)
  assert.equal(mainHomes[role].name,memberNames[account],at)
  assert.equal(mainHomes.length,seats===5?5:4,at)
  assert.deepEqual(mainHomes.slice(seats).map(h=>h.name),Array(mainHomes.length-seats).fill(''),at)
  assert.equal(allMailPosts.length,seats,at)
  const post=allMailPosts[role];assert.equal(mailboxAt(post.x,post.z,true),role,at)
  assert.equal(hasYard(role%2),true,at)
  assert.equal(hillHamletMode(),world==='dkrc'?5:4,at)
  const spot=startSpot({zone:'lava',seed:0,route:2,x:0,z:0,yaw:0},role%2,role>=2,role)
  assert.equal(spot.zone,'home',at);assert.equal(atHomeDoor(role,spot.x,spot.z),true,at)
  assert.equal(walkingGround('home',0,spot.x,spot.z)!==null,true,at)
  assert.equal(houseKey(role%2,role),'house:'+role,at)
  for(let other=0;other<seats;other++)assert.equal(otherHousehold(role,other),role!==other,at)
 }
})
test('the fifth member of DKRC has the hill home, with a level yard up there',()=>{
 selectGuestStorage(4,'dkrc')
 assert.equal(mainHomes[4].name,'태영');assert.ok(mainHomes[4].y>6);assert.equal(allMailPosts[4].y,mainHomes[4].y)
 for(let c=0;c<9;c++)for(let r=0;r<4;r++){const {x,z}=yardCell(0,c,r);assert.ok(Math.abs(walkingGround('home',0,x,z)-yardLevel(0))<.05,c+'/'+r)}
 assert.equal(hasYard(1),false)
})
test('five seats exist only where five people live, and the old island still admits four',()=>{
 const seats=()=>[0,1,2,3,4,5].filter(isRole)
 const boarding=()=>readPose({role:1,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0,trip:{id:'t',index:1,variant:0,stage:'offer',host:1,members:[0,1,2,3,4]}},0,false)
 selectGuestStorage(0,'dkrc');assert.deepEqual(seats(),[0,1,2,3,4]);assert.equal(isSeat(4),true);assert.ok(boarding(),'five may board')
 for(const world of ['janghowon','healing','boksul','kkuik']){selectGuestStorage(0,world);assert.deepEqual(seats(),[0,1,2,3],world)}
 assert.equal(boarding(),null)
 assert.equal(isRole('1'),false)
})
test('all five can land side by side on every pier',()=>{
 selectGuestStorage(4,'dkrc')
 for(const id of ['lava','ice','desert','amazon','moon','sky','deep']){
  const spots=[0,1,2].flatMap(row=>landing(id,0,row)).slice(0,5)
  for(const [i,a] of spots.entries()){
   assert.notEqual(walkingGround(id,0,a.x,a.z),null,id+i)
   for(const b of spots.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1,id+i)
  }
 }
})
test('a member never meets a double, and siru walks with Hyerin of Janghowon alone',()=>{
 for(const [world,{members}] of Object.entries(fourWorlds)){
  selectGuestStorage(0,world)
  let roster;assert.equal(enrolMembers({setWorldRoster:v=>{roster=validatedWorldRoster(v);return !!roster}}),true)
  for(const id of members)assert.equal(worldResidentVisible(id==='kyungmin'?'kang':id,roster),false,world+id)
  assert.equal(worldResidentVisible('hyerin',roster),!members.includes('hyerin'))
  assert.deepEqual([0,1,2,3,4].filter(r=>siruOwner(world,r)),world==='janghowon'?[3]:[],world)
 }
 selectGuestStorage(4,'dkrc');assert.ok(Array.isArray(travelPetVisitors({role:4},'dkrc')))
 selectGuestStorage(0);assert.equal(enrolMembers({setWorldRoster:()=>assert.fail()}),false)
 assert.equal(siruOwner('kkuik',3),true)
})
test('saves are apart by account and world, while the chosen character follows the account',()=>{
 const save='kkuik.homestead.v1',look='kkuik.avatar.v1.0',keys=new Set
 for(const {world,role} of every){selectGuestStorage(role,world);keys.add(storageKey(save))}
 assert.equal(keys.size,15)
 localStorage.setItem(look,'kyungmin');localStorage.setItem('kkuik.visitor.2.'+look,'jinju')
 selectGuestStorage(0,'dkrc');assert.equal(avatarChoices().get(0),'kyungmin')
 assert.equal(avatarChoices().choose(0,'park'),true)
 selectGuestStorage(0,'boksul');assert.equal(avatarChoices().get(0),'park')
 selectGuestStorage(2,'janghowon');assert.equal(avatarChoices().get(0),'jinju')
 selectGuestStorage(0);assert.equal(avatarChoices().get(0),'kyungmin','the old island keeps its own')
})
test('members who were never drawn as a player start as themselves and nobody inherits old looks',()=>{
 localStorage.setItem('kkuik.avatar.v1.0','jjun')
 localStorage.setItem('kkuik.visitor.2.kkuik.avatar.v1.0','jjun')
 for(const {world,account,role} of every){
  selectGuestStorage(role,world)
  if(characterSeat(role)>=0){assert.equal(ownPortrait(role),undefined);continue}
  assert.equal(avatarChoices().get(role%2),account,world+account)
  assert.ok(avatarRoster(role).some(c=>c.key===account),account)
  avatarChoices().choose(role%2,'hyoseon');assert.equal(avatarChoices().get(role%2),'hyoseon')
  avatarChoices().choose(role%2,'default');assert.equal(avatarChoices().get(role%2),account)
 }
})
test('the badge counts everybody, and the old island keeps its own line',()=>{
 selectGuestStorage(4,'dkrc');const live={ready:()=>true,others:()=>[1,2,3]}
 assert.equal(memberLine(4,live),'태영 · 4 / 5명');assert.equal(memberLine(4,{...live,ready:()=>false}),'태영 · 연결 중…')
 selectGuestStorage(0);assert.equal(memberLine(0,live),undefined);assert.equal(seatsOf('kkuik')||0,0)
})
