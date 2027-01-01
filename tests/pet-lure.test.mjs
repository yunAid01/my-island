import assert from 'node:assert/strict'
import test from 'node:test'
import {activeLure,bait,lureAssignments,trainPoint} from '../src/world/social/pet-lure.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
const pose=(role,x=0,game,tool='rod')=>({role,x,y:0,z:0,zone:'home',seed:0,yaw:0,wave:false,action:'',age:0,game,tool})
const now=50000,own={slot:0,x:.5,y:0,z:0},other={slot:8,x:1,y:0,z:0},remote={slot:9,x:12,y:0,z:0},siru={slot:12,x:2,y:0,z:0}
test('bait is an independent idle rod action, expires in 10s and rejects changed tool',()=>{
 const a=pose(0),g=bait(a,now)
 assert.deepEqual(g,{kind:'lure',until:60000})
 assert(activeLure({...a,game:g},now+9999))
 assert(!activeLure({...a,game:g},now+10000))
 assert(!activeLure({...a,game:g,tool:'net'},now))
 assert(!bait({...a,action:'hammer'},now))
 assert(!bait({...a,fishing:{phase:'wait'}},now))
 assert.deepEqual(readPose(publicPose({...a,game:g}),1)?.game,g)
 assert.equal(readPose({...a,tool:'net',game:g},1),null)
})
test('own and other nearby unique pets follow, deterministic order-independent per-pet tie, no owner change',()=>{
 const g={kind:'lure',until:60000},a=pose(0,0,g),b=pose(1,1)
 assert.deepEqual(lureAssignments([a,b],[own,other,remote,siru],now).map(x=>x.slot),[0,8,12])
 const c={...b,game:g},pets=[own,other,siru,own]
 const result=lureAssignments([a,c],pets,now)
 assert.deepEqual(result,lureAssignments([c,a],[...pets].reverse(),now))
 assert.equal(result.length,3)
 assert.equal(lureAssignments([a,c],pets,now+10000).length,0)
 assert.equal(lureAssignments([a],pets,now).length,1)
 assert.equal(lureAssignments([a,{...b,hammerOff:true}],pets,now).length,1)
 assert.notDeepEqual(trainPoint(a,0),trainPoint(a,1))
})
