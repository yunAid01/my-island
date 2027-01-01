import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {slotCount,wildMonster} from '../src/world/monsters/roster.ts'
import {defeat,monsterNumber,unlocked} from '../src/world/monsters/monster-book.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
const profile=home=>({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})

test('처치한 종만 캐릭터별로 등록하고, 다른 순찰 위치나 다시 접속해도 유지한다',()=>{
 const s=settlement(null)
 assert.equal(validProfile(profile(s),0),true)
 assert.deepEqual(unlocked(s,0),[])
 assert.equal(defeat(s,0,'home',0),false)
 assert.equal(defeat(s,0,'ice',slotCount),false)
 assert.equal(defeat(s,0,'ice',9),true)
 assert.equal(defeat(s,0,'ice',2),false)
 assert.deepEqual(unlocked(s,0),[monsterNumber('ice',2)])
 assert.deepEqual(unlocked(s,1),[])
 assert.equal(defeat(s,1,'ice',4),true)
 assert.equal(unlocked(s,0).length,1)
 assert.equal(validProfile(profile(s),0),true)
 assert.deepEqual(settlement(JSON.stringify(s)),s)
})

test('일반형과 같은 자세를 쓰는 대형도 별도 항목이며 모든 순찰이 128종에 대응한다',()=>{
 const s=settlement(null)
 for(const id of ids.slice(1)){
  const seen=new Map()
  for(let slot=0;slot<slotCount;slot++){
   const rank=wildMonster(id,slot),species=rank.kind??rank.species??rank.tier+'/'+rank.variant
   assert.equal(defeat(s,0,id,slot),!seen.has(species))
   if(seen.has(species))assert.equal(monsterNumber(id,slot),seen.get(species))
   seen.set(species,monsterNumber(id,slot))
  }
  assert.equal(seen.size,16)
 }
 assert.equal(unlocked(s,0).length,128)
 assert.equal(validProfile(profile(s),0),true)
})

test('잘못된 처치 목록은 서버가 거절하고 로컬에서 그 항목만 제외한다',()=>{
 for(const defeated of [null,{},[[]],[[1,1],[]],[[128],[]],[[],[-1]],[[.5],[]],[['1'],[]]]){
  const home={...settlement(null),miles:235,defeated}
  assert.equal(validProfile(profile(home),0),false)
  assert.deepEqual(settlement(JSON.stringify(home)),{...settlement(null),miles:235})
 }
})
