import test from 'node:test'
import assert from 'node:assert/strict'
import {sisterAt,staying,stops} from '../../../../src/world/residents/sister/day.ts'
import {sisterLines,sisterTalk} from '../../../../src/world/residents/sister/talk.ts'
import {excursionPass} from '../../../../src/world/residents/life/resident-ground.ts'
import {residentCanRest} from '../../../../src/world/residents/life/resident-rail.ts'
import {setRailClock,trainBlocks} from '../../../../src/world/island-rail/footing.ts'
test('the big sister stands and walks only on open ground, without a jump',()=>{
 for(const s of stops)assert.ok(excursionPass(s.x,s.z)&&excursionPass(s.x+1.4*Math.sin(s.yaw),s.z+1.4*Math.cos(s.yaw)),s.scene)
 let before=sisterAt(0);const stayed=new Set()
 for(let t=.2;t<staying*stops.length*2;t+=.2){
  const now=sisterAt(t)
  assert.ok(Math.hypot(now.x-before.x,now.z-before.z)<.4,'jump at '+t)
  assert.ok(excursionPass(now.x,now.z),'blocked at '+t)
  if(!residentCanRest(now.x,now.z)){
   assert.ok(['walk','run'].includes(now.kind),'resting on railway at '+t)
   setRailClock(t);assert.ok(!trainBlocks(now.x,now.z),'crossing under the train at '+t)
  }
  if(now.kind!=='walk')stayed.add(now.stop)
  before=now
 }
 assert.equal(stayed.size,stops.length)
 assert.deepEqual(sisterAt(431.2),sisterAt(431.2))
})
test('she does not repeat a recent talk and keeps her pages short',()=>{
 const told=[],heard=[]
 for(let i=0;i<8;i++)heard.push(sisterLines('alley',13,told,()=>(i*.37)%1).join('|'))
 assert.equal(new Set(heard).size,8)
 for(const page of Object.values(sisterTalk).flat().flatMap(l=>l.split('|')))assert.ok(page.length>2&&page.length<46,page)
})
