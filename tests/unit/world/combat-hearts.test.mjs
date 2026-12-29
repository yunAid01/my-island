import test from 'node:test'
import assert from 'node:assert/strict'
import {dizzyLeft,fighting,heartRules as rules,hurt,mend,newHearts} from '../../../src/world/combat/hearts.ts'
import {caught,newTemper,prowl,prowlPose,startle,temperRules as wild} from '../../../src/world/combat/temper.ts'

test('five hearts, one a blow, with a safe moment after each, and ten dizzy seconds at the end',()=>{
 const h=newHearts();let t=100
 assert.equal(h.left,5)
 for(let i=4;i>0;i--){assert.equal(hurt(h,t),'hit');assert.equal(h.left,i);assert.equal(hurt(h,t+rules.safe*.9),'safe');t+=rules.safe+.01}
 assert.equal(hurt(h,t),'down');assert.equal(dizzyLeft(h,t),10)
 assert.equal(hurt(h,t+3),'safe');assert.equal(mend(h,t+9.9),undefined)
 assert.equal(mend(h,t+10),'up');assert.equal(h.left,rules.after);assert.equal(dizzyLeft(h,t+10),0)
 assert.equal(hurt(h,t+10.5),'safe')
})
test('a friend beside a dizzy fighter gets them up at once with every heart',()=>{
 const h=newHearts();h.left=1;hurt(h,50)
 assert.equal(mend(h,50.2,{friend:.5}),undefined);assert.equal(mend(h,53,{friend:4}),undefined)
 assert.equal(mend(h,53.1,{friend:1.2}),'helped');assert.equal(h.left,5)
})
test('hearts return only after the fight has gone quiet, and quicker over a snack',()=>{
 const quiet=newHearts();hurt(quiet,0);hurt(quiet,2);fighting(quiet,5)
 assert.equal(mend(quiet,10.5),undefined);assert.equal(mend(quiet,11.1),'heart');assert.equal(mend(quiet,11.5),undefined);assert.equal(mend(quiet,12.8),'heart');assert.equal(quiet.left,5)
 const fed=newHearts();hurt(fed,0);hurt(fed,2)
 assert.equal(mend(fed,2.5,{eating:true}),undefined);assert.equal(mend(fed,3.4,{eating:true}),'heart');assert.equal(mend(fed,4.3,{eating:true}),'heart')
})
const run=(m,you,to,from=0,eager=true)=>{const seen=[];for(let t=from;t<to;t+=1/60){const e=prowl(m,t,{x:0,z:0},you(t),eager);if(e)seen.push([e,+t.toFixed(2)])}return seen}
test('a monster tells every pounce long enough to step off the mark',()=>{
 const m=newTemper(),still=run(m,()=>({x:0,z:2.5}),wild.wait+wild.tell+wild.bite+.2)
 assert.deepEqual(still.map(e=>e[0]),['tell','bite']);assert.ok(still[1][1]-still[0][1]>1.2);assert.ok(caught(m,{x:0,z:2.5}))
 const n=newTemper(),walked=run(n,t=>({x:Math.max(0,t-wild.wait-wild.lock-.1)*2.4,z:2.5}),wild.wait+wild.tell+wild.bite+.2)
 const end=walked.at(-1)[1];assert.equal(walked.at(-1)[0],'bite');assert.ok(!caught(n,{x:(end-wild.wait-wild.lock-.1)*2.4,z:2.5}))
})
test('it leaves alone whoever is far, unarmed or resting, and a blow breaks only the first tell',()=>{
 assert.deepEqual(run(newTemper(),()=>({x:9,z:0}),6),[]);assert.deepEqual(run(newTemper(),()=>({x:1,z:1}),6,0,false),[])
 const m=newTemper();run(m,()=>({x:0,z:2}),wild.wait+.4);assert.equal(m.phase,'tell')
 startle(m,wild.wait+.4);assert.equal(m.phase,'rest');assert.deepEqual(prowlPose(m,wild.wait+.5),{out:0,up:0,squash:0,tip:0,shiver:0})
 const later=run(m,()=>({x:0,z:2}),wild.wait+.4+wild.rest+wild.wait+.3,wild.wait+.4);assert.equal(later.at(-1)[0],'tell')
 startle(m,m.at+.3);assert.equal(m.phase,'tell')
})
