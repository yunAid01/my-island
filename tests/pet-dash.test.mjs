import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {caughtPet,scoopPet,dashWinner,tagCarrier} from '../src/world/social/pet-dash.ts'
const pose=(role,x=0,game)=>({role,x,y:0,z:0,zone:'home',seed:0,yaw:0,wave:false,action:'',age:0,game})
const pet={slot:8,x:.2,y:0,z:0},now=50000
const claim={kind:'dash',slot:8,until:62000}
test('only consenting empty-handed walkers next to an actual other follower may pick it up',()=>{
 const me=pose(3),owner=pose(1,5)
 assert.deepEqual(caughtPet(me,[me,owner],[pet],now),claim)
 for(const change of [{hammerOff:true},{vehicle:'bike'},{tubes:true},{rail:true},{fall:true},{daycare:['park']}])
  assert.equal(caughtPet(me,[me,{...owner,...change}],[pet],now),undefined)
 for(const candidate of [{...pet,slot:24},{...pet,x:3},{...pet,y:1}])
  assert.equal(caughtPet(me,[me,owner],[candidate],now),undefined)
 for(const tool of ['rod','net','shovel','hammer','axe','can','sword','spear','bugnet']){
  const armed={...me,tool}
  assert.equal(caughtPet(armed,[armed,owner],[pet],now),undefined,tool)
 }
 for(const change of [{hammerOff:true},{action:'hammer'},{snack:{kind:'apple'}},{vehicle:'bike'}])
  assert.equal(caughtPet({...me,...change},[me,owner],[pet],now),undefined)
 assert.deepEqual(caughtPet({...me,tool:''},[me,owner],[pet],now),claim)
})
test('carry lasts past 12 seconds; one deterministic carrier only, safe release on leave or unavailable pose',()=>{
 const owner=pose(1),a=pose(0,8,claim),b=pose(3,4,claim)
 for(const people of [[owner,a,b],[b,a,owner]]){
  assert.equal(dashWinner(8,people,now),a)
  assert.equal(dashWinner(8,people,claim.until),a)
  assert.equal(dashWinner(8,people,now+120000),a)
  assert.equal(dashWinner(8,people,now-2000),undefined,'future token rejected')
 }
 assert.equal(dashWinner(8,[b],now),undefined,'owner disconnected')
 assert.equal(dashWinner(8,[owner],now),undefined,'carrier disconnected')
 assert.equal(dashWinner(8,[b,{...owner,hammerOff:true}],now),undefined)
 assert.equal(dashWinner(8,[owner,{...b,vehicle:'bike'}],now),undefined)
 assert.equal(dashWinner(8,[owner,{...b,tool:'sword'}],now),undefined)
 assert.equal(caughtPet(pose(2),[owner,b],[pet],now),undefined)
})
test('legitimate owner must approach and tag actual carrier; foreign, remote, forged, stale and legacy recalls fail',()=>{
 const late=now+18000,carrier=pose(3,8,claim),owner=pose(1,5),bystander=pose(2,8)
 assert.equal(tagCarrier(owner,[owner,carrier,bystander],late),undefined,'too far')
 assert.equal(tagCarrier(bystander,[owner,carrier,bystander],late),undefined,'nonowner')
 const close={...owner,x:6.1},tag=tagCarrier(close,[close,carrier,bystander],late)
 assert.deepEqual(tag,{kind:'recall',slot:8,carrier:3,claim:claim.until,until:late+4000})
 assert.equal(dashWinner(8,[{...close,game:tag},carrier,bystander],late),undefined)
 assert.equal(dashWinner(8,[{...owner,game:tag},carrier],late),carrier,'remote forged matching token')
 assert.equal(dashWinner(8,[{...close,game:{...tag,claim:claim.until-1}},carrier],late),carrier,'other claim')
 assert.equal(dashWinner(8,[{...close,game:{...tag,carrier:2}},carrier],late),carrier,'other carrier')
 assert.equal(dashWinner(8,[close,carrier,{...bystander,game:tag}],late),carrier,'nonowner spoof')
 assert.equal(dashWinner(8,[{...close,game:{kind:'recall',until:late+4000}},carrier],late),carrier,'legacy remote recall ignored')
 assert.equal(dashWinner(8,[{...close,game:tag},carrier],late+4500),carrier,'stale receipt has no authority')
 assert.equal(tagCarrier({...close,y:1},[{...close,y:1},carrier],late),undefined,'height')
})
test('simultaneous opposite grabs choose a single duel rather than duplicate or deadlock',()=>{
 const a=pose(0,0,claim),b=pose(1,0,{kind:'dash',slot:0,until:claim.until})
 for(const people of [[a,b],[b,a]]){
  assert.equal(dashWinner(8,people,now),a)
  assert.equal(dashWinner(0,people,now),undefined)
 }
})
test('dash and tag poses reject spoofed owner, invalid slots, tools, extra fields and other places',()=>{
 const p=pose(3,1,claim)
 assert.deepEqual(readPose(publicPose(p),1).game,claim)
 assert.equal(publicPose({...p,tool:'rod'}).game,undefined)
 for(const game of [null,{...claim,private:'bad'},{...claim,until:Infinity},{...claim,kind:'unknown'},
  ...[-1,1.5,11,27,40].map(slot=>({...claim,slot}))]){
  assert.equal(readPose({...p,game},1),null)
  assert.equal(publicPose({...p,game}).game,undefined)
 }
 for(const zone of ['room','travel','ice'])assert.equal(readPose({...p,zone},1),null)
 const receipt={kind:'recall',slot:8,carrier:3,claim:claim.until,until:now+4000},owner=pose(1,0,receipt)
 assert.deepEqual(readPose(publicPose(owner),3).game,receipt)
 assert.equal(readPose({...owner,role:2},3),null)
 for(const invalid of [{...receipt,carrier:1},{...receipt,slot:0},{...receipt,claim:0},{...receipt,secret:true}]){
  assert.equal(readPose({...owner,game:invalid},3),null)
 }
 assert.deepEqual(readPose({...owner,game:{kind:'recall',until:now+4000}},3).game,{kind:'recall',until:now+4000})
})
test('comic scoop requires an idle real net and still publishes barehand carry only',()=>{
 const me={...pose(0),tool:'net'},owner=pose(1,5)
 const game=scoopPet(me,[me,owner],[pet],now)
 assert.equal(game.scoop,true)
 for(const tool of ['', 'rod','sword'])assert.equal(scoopPet({...me,tool},[me,owner],[pet],now),undefined)
 assert.equal(scoopPet({...me,action:'hammer'},[me,owner],[pet],now),undefined)
 assert.equal(readPose({...me,game},1),null)
 assert.deepEqual(readPose({...me,tool:undefined,game},1)?.game,game)
})
test('beside the friend is enough while the pets play close by, and Boksul comes first',()=>{
 const me=pose(0),owner=pose(1,2),wawa={slot:9,x:.3,y:0,z:0},far={slot:8,x:5,y:0,z:0}
 assert.equal(caughtPet(me,[me,owner],[wawa,far],now).slot,8)
 assert.equal(caughtPet(me,[me,owner],[wawa],now).slot,9)
 assert.equal(caughtPet(me,[me,owner],[{...far,x:9}],now),undefined,'strayed too far')
 assert.equal(caughtPet(me,[me,{...owner,x:3}],[far],now),undefined,'neither within reach')
})
