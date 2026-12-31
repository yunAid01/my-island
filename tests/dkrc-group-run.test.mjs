import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {clubAt,clubStay} from '../src/world/residents/club/days.ts'
import {clubTalk} from '../src/world/residents/club/talk.ts'
import {hillRunTalk} from '../src/world/residents/club/dkrc-talk.ts'
import {groupRunTiming,groupRunSpacing,runners} from '../src/world/residents/club/group-run.ts'
import {groupRunGround,runningLoop} from '../src/world/residents/club/group-run-route.ts'
import {selectHillHamlet,hillResidentVisible} from '../src/world/residents/club/hill-hamlet.ts'
const staying=3*clubStay,distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// The live game always plays with the station by the hill; the run once stopped there unseen.
for(const west of [true,false])test((west?'west station: ':'old station: ')+'four-mode group run assembles sequentially, follows the same public rounded loop and returns to the ordinary routine continuously',()=>{
 selectHillHamlet(4);setWestStationLayout(west)
 try{
  const timing=groupRunTiming(staying),loop=runningLoop();assert.ok(timing&&loop)
  assert.ok(timing.total>140&&timing.total<170);assert.equal(timing.period,staying+240)
  const phases=new Set();let previous,min=Infinity,max=0
  for(let t=0;t<timing.period*2;t+=.1){
   const all=runners.map(id=>clubAt(id,t))
   if(previous)for(let i=0;i<3;i++)max=Math.max(max,distance(all[i],previous[i]))
   previous=all
   if(!all[0].groupRun)continue
   assert.ok(all.every(p=>p.groupRun&&groupRunGround(p.x,p.z)))
   for(const p of all)phases.add(p.groupRun)
   for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)min=Math.min(min,distance(all[i],all[j]))
   if(all[0].groupRun==='run'){
    assert.ok(all.every(p=>p.groupRun==='run'&&p.kind==='run'))
    assert.ok(distance(all[0],all[1])>3.3&&distance(all[0],all[1])<=groupRunSpacing+.001)
    assert.ok(distance(all[0],all[2])>5.8)
   }
  }
  assert.deepEqual([...phases].sort(),['gather','pause','return','run'])
  assert.ok(min>2.5);assert.ok(max<.34)
  for(const t of [timing.run+.25,timing.run+14.1,timing.rest+4,timing.back+2])for(const id of runners){
   const a=clubAt(id,t),rejoin=clubAt(id,t+timing.period*20)
   assert.equal(a.groupRun,rejoin.groupRun);assert.ok(distance(a,rejoin)<1e-7)
  }
 }finally{selectHillHamlet(0);setWestStationLayout(false)}
})
test('normal and 5 mode keep ordinary life and reserve Tae-young without NPC duplication',()=>{
 for(const mode of [0,5]){selectHillHamlet(mode);for(const id of runners)assert.equal(clubAt(id,620).groupRun,undefined)}
 assert.equal(hillResidentVisible('taeyoung',5),false);selectHillHamlet(0)
})
test('original group banter and normal hobbies remain personal and varied',()=>{
 assert.ok(hillRunTalk.beomjin.some(line=>line.includes('풀코스 정도는 뛰어야 DKRC 회장이지')))
 assert.ok(clubTalk.taeyoung.any.some(line=>line.includes('셰리 캐스크')))
 assert.ok(clubTalk.taeyoung.any.some(line=>line.includes('비메모리랑 회로')))
 assert.ok(clubTalk.taeyoung.any.some(line=>line.includes('퇴근')))
 for(const word of ['거문고','발레','쉬는 시간','단국대'])assert.ok(clubTalk.seoyeon.any.some(line=>line.includes(word)))
})
