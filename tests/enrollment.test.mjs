import test from 'node:test'
import assert from 'node:assert/strict'
import {validEnrollment,playAt} from '../src/world/accounts/enrollment.ts'
import {isNewcomer,rosters} from '../src/world/pets/pet-looks.ts'

test('daycare rejects duplicates, outsiders, sparse arrays and invalid seats',()=>{
 for(const role of [0,1,2,3]){
  assert.ok(validEnrollment(rosters[role%2],role))
  assert.ok(!validEnrollment(rosters[1-role%2],role))
  for(const bad of [['dragon','dragon'],['elephant'],{},null,'dragon',Array(1)])assert.ok(!validEnrollment(bad,role))
 }
 assert.ok(validEnrollment(['boksul','plaza'],0),'a list from before the plaza pup left still counts')
 assert.ok(!validEnrollment(['plaza'],1))
 for(const seat of [-1,.5,4])assert.ok(!validEnrollment([],seat))
})
test('the first seven keep their laps in the yard and the newcomers fit between them',()=>{
 for(let t=0;t<14;t+=.1){
  const runners=rosters.flatMap((team,seat)=>team.map(id=>({...playAt(seat,id,t),young:isNewcomer(id)})))
  for(const [i,p] of runners.entries()){
   assert.ok(Math.abs(p.x)<=3.181&&Math.abs(p.z)<=2.821&&Number.isFinite(p.yaw))
   for(const q of runners.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>(p.young||q.young?1.3:1.95))
  }
 }
})

test('enrolled pets vary their own gait, hop, and look around on a shared clock',()=>{
 const pace=new Set(),peers=new Set()
 let peak=0,slow=false,run=false
 for(let k=0;k<600;k++){
  const t=1772611200+k/30
  const speeds=['boksul','tiger'].map(id=>{
   const p=playAt(0,id,t),q=playAt(0,id,t+1/30)
   peak=Math.max(peak,p.y)
   const speed=Math.hypot(q.x-p.x,q.z-p.z)*30
   assert.ok(speed<4.5)
   return speed
  })
  pace.add(Math.round(10*speeds[0]))
  peers.add(Math.round(10*(speeds[0]-speeds[1])))
  slow ||= speeds[0]<.52
  run ||= speeds[0]>3.3
 }
 assert.ok(peak>.18&&slow&&run)
 assert.ok(pace.size>12&&peers.size>6)
})
