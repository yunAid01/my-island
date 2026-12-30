import test from 'node:test'
import assert from 'node:assert/strict'
import {strategySession,patience,pace} from '../../../../src/world/strategy/session.ts'
import {publicPose,readPose} from '../../../../src/world/talk/pair.ts'
import {passing} from '../../../../src/world/strategy/types.ts'

let time=1e12
const now=()=>time
const pose=(role,table)=>({role,zone:'travel',park:true,seed:0,x:5,y:0,z:4,yaw:0,action:'',age:0,wave:false,table})
function park(roles){
 const at=roles.map(r=>strategySession(r,now,()=>.4))
 const tick=(deaf=[])=>{const sent=at.map((s,i)=>JSON.parse(JSON.stringify(publicPose(pose(roles[i],s.packet())))));at.forEach((s,i)=>s.tick(sent.map((p,k)=>deaf.includes(k)?null:readPose(p,roles[i])).filter(Boolean)));time+=100}
 return {at,tick}
}
const step=s=>s.view().moves.find(m=>!passing(m))
test('a friend sits down, picks the opening and both boards stay the same move by move',()=>{
 const {at:[a,b,c],tick}=park([0,3,1]);assert.ok(a.host('janggi',-1,2));tick()
 assert.deepEqual(b.view().offers.map(o=>[o.host,o.kind,o.side,o.set]),[[0,'janggi',-1,2]])
 assert.ok(b.join(0,1)&&c.join(0,0));tick();tick();tick()
 assert.deepEqual(a.view().match.sets,[1,2]);assert.deepEqual(b.view().match.sets,[1,2]);assert.equal(b.view().mine,1);assert.equal(a.view().friend,3)
 assert.equal(c.view().way,'idle');assert.match(c.view().notice,/먼저/)
 assert.ok(!a.move(step(b)))
 for(let i=0;i<12;i++){const s=i%2?a:b;time+=pace.travel;assert.ok(s.move(step(s)),String(i));tick();tick()}
 assert.equal(a.view().match.log.length,12);assert.deepEqual(a.view().match.log,b.view().match.log)
 a.resign();tick();assert.deepEqual(b.view().match.end,{winner:1,why:'resign'})
})
test('a short silence is forgiven, a long one ends the game, and leaving says goodbye',()=>{
 const {at:[a,b],tick}=park([2,3]);a.host('chess',1,0);tick();b.join(2,0);tick();tick()
 assert.ok(a.move(step(a)));tick([1]);assert.ok(a.view().away);tick();assert.ok(!a.view().away);assert.equal(b.view().match.log.length,1)
 b.leave();tick();assert.deepEqual(a.view().match.end,{winner:1,why:'resign'})
 const {at:[c,d],tick:t}=park([2,3]);c.host('chess',1,0);t();d.join(2,0);t();t();t([1]);time+=patience+1;t([1]);assert.equal(c.view().match.end.why,'away')
})
test('packets with rules broken or strange shapes never reach the table',()=>{
 const good={strat:'chess',host:1,guest:0,id:5,side:1,set:0,seq:1,tail:'0ab',quit:false}
 assert.ok(readPose(pose(1,good),0))
 for(const bad of [{seq:2},{tail:'0a"'},{host:2,guest:3},{set:4},{side:0},{guest:1},{extra:1},{id:-1}])assert.equal(readPose(pose(1,{...good,...bad}),0),null,JSON.stringify(bad))
 const {at:[a,b],tick}=park([0,1]);a.host('chess',1,0);tick();b.join(0,0);tick();tick()
 const lie={...b.packet(),seq:1,tail:'0ab'};a.tick([readPose(pose(1,lie),0)]);assert.equal(a.view().match.log.length,0)
})
test('a pet thinks first, answers with a legal move, and a move can be taken back',()=>{
 const s=strategySession(0,now,()=>.4);s.pet('chess',1,0,0);assert.ok(s.move(step(s)));assert.equal(s.packet(),undefined)
 s.tick([],50);assert.equal(s.view().match.log.length,1)
 for(let i=0;i<200&&s.view().match.log.length<2;i++){time+=100;s.tick([],50)}
 assert.equal(s.view().match.log.length,2);assert.ok(s.back());assert.equal(s.view().match.log.length,0);assert.ok(!s.back())
 s.pet('janggi',-1,0,0);for(let i=0;i<200&&!s.view().match.log.length;i++){time+=100;s.tick([],50)}
 assert.equal(s.view().match.log.length,1);assert.ok(!s.back()||s.view().match.log.length===0)
})
