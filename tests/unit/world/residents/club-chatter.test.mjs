import test from 'node:test'
import assert from 'node:assert/strict'
import {clubAt,clubStay} from '../../../../src/world/residents/club/days.ts'
import {clubChatter,chatterPeriod,chatterTurn} from '../../../../src/world/residents/club/chatter.ts'
import {hillResidentVisible,selectHillHamlet} from '../../../../src/world/residents/club/hill-hamlet.ts'
import {wanderPass} from '../../../../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../../../../src/world/residents/life/resident-rail.ts'
const ids=['beomjin','taeyoung','seoyeon']
const synthetic=ids.map((id,i)=>({id,x:i===1?3:0,z:i===2?3:0,speed:0,kind:'observe'}))
test('nearby stationary friends take deterministic turns with a genuine cooldown; no distant, sleeping or running actor speaks',()=>{
 const first=clubChatter(0,synthetic),second=clubChatter(chatterTurn+.2,synthetic),third=clubChatter(chatterTurn*2+.2,synthetic)
 assert.deepEqual([first.speaker.id,second.speaker.id,third.speaker.id],ids)
 assert.deepEqual(first,clubChatter(0,synthetic));assert.notEqual(first.text,clubChatter(chatterPeriod,synthetic).text)
 assert.equal(clubChatter(20,synthetic),undefined)
 for(const bad of [{speed:1},{kind:'nap'},{groupRun:'run'},{x:50}]){
  const talk=clubChatter(0,[synthetic[0],{...synthetic[1],...bad},synthetic[2]])
  assert.ok(talk&&!talk.participants.some(p=>p.id==='taeyoung'))
 }
 assert.equal(clubChatter(0,[synthetic[0]]),undefined)
})
test('authored ordinary and hill walking routes yield real stationary meetings, including two residents in five-member mode',()=>{
 try{for(const mode of [0,4,5]){selectHillHamlet(mode);const seen=new Set();let triple=false,seenPair=false
  for(let t=0;t<(mode?3:5)*clubStay+240;t+=1){const present=ids.filter(id=>hillResidentVisible(id,mode)).map(id=>({id,...clubAt(id,t)})),talk=clubChatter(t,present)
   if(!talk)continue
   for(const p of talk.participants){assert(wanderPass(p.x,p.z)&&residentCanRest(p.x,p.z));assert(p.speed<=.05);assert(hillResidentVisible(p.id,mode))}
   seen.add(talk.speaker.id);triple||=talk.participants.length===3;seenPair||=talk.participants.length===2
  }
  assert(seen.has('beomjin')&&seen.has('seoyeon'),String(mode));if(mode===5){assert(!seen.has('taeyoung'));assert(seenPair)}else{assert(triple);assert(seen.has('taeyoung'))}
 }}finally{selectHillHamlet(0)}
})
