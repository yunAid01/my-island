import test from 'node:test'
import assert from 'node:assert/strict'
import {dizzyLeft,fighting,heartRules as rules,hurt,mend,newHearts} from '../../../src/world/combat/hearts.ts'
import {caught,mannerOf,newTemper,prowl,prowlPose,stands,startle,temperRules as wild} from '../../../src/world/combat/temper.ts'
import {manners} from '../../../src/world/combat/manners.ts'
import {fallOf,fallTimes} from '../../../src/world/combat/falls.ts'
import {reelAt} from '../../../src/world/combat/reel.ts'
import {fightKey,fightStill,validFight} from '../../../src/world/combat/fight-pose.ts'
import {publicPose,readPose} from '../../../src/world/talk/pair.ts'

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
 assert.deepEqual(still.map(e=>e[0]),['tell','bite']);assert.ok(still[1][1]-still[0][1]>1);assert.ok(caught(m,{x:0,z:2.5}))
 const n=newTemper(),walked=run(n,t=>({x:Math.max(0,t-wild.wait-wild.lock-.1)*4,z:2.5}),wild.wait+wild.tell+wild.bite+.2)
 const end=walked.at(-1)[1];assert.equal(walked.at(-1)[0],'bite');assert.ok(!caught(n,{x:(end-wild.wait-wild.lock-.1)*4,z:2.5}))
})
const calm={out:0,up:0,squash:0,tip:0,shiver:0,low:0}
test('it leaves alone whoever is far, unarmed or resting, and a blow breaks only the first tell',()=>{
 assert.deepEqual(run(newTemper(),()=>({x:9,z:0}),6),[]);assert.deepEqual(run(newTemper(),()=>({x:1,z:1}),6,0,false),[])
 const m=newTemper();run(m,()=>({x:0,z:2}),wild.wait+.4);assert.equal(m.phase,'tell')
 startle(m,wild.wait+.4);assert.equal(m.phase,'rest');assert.deepEqual(prowlPose(m,wild.wait+.5),calm)
 const later=run(m,()=>({x:0,z:2}),wild.wait+.4+wild.rest+wild.wait+.3,wild.wait+.4);assert.equal(later.at(-1)[0],'tell')
 startle(m,m.at+.3);assert.equal(m.phase,'tell')
 const big=newTemper(0,{stout:true});run(big,()=>({x:0,z:2}),wild.wait+.4);startle(big,wild.wait+.4);assert.equal(big.phase,'tell')
})
const speed=5
/** Somebody who walks out of the way as soon as the mark has stopped following. */
const dodge=(style,away)=>{const m=newTemper(0,{style}),at={x:0,z:2.6};let hit=0,round=0;for(let t=0;t<7;t+=1/60){const e=prowl(m,t,{x:0,z:0},at,true);if(e==='tell')round++;if(e==='bite'&&caught(m,at))hit++;if(m.phase==='tell'&&t-m.at>=mannerOf(m).lock||m.phase==='pounce')away(at,speed/60);if(round>2)break}return hit}
test('every way to attack can be walked out of, and strikes whoever stands still',()=>{
 for(const style of Object.keys(manners)){
  const m=newTemper(0,{style}),at={x:0,z:2.6};let hits=0,told=-1;for(let t=0;t<6&&!(m.phase==='rest');t+=1/60){const e=prowl(m,t,{x:0,z:0},at,true);if(e==='tell'&&told<0)told=t;if(e==='bite'){assert.ok(t-told>.8,style);if(caught(m,at))hits++}}
  assert.equal(hits,style==='twice'?2:1,style)
  assert.equal(dodge(style,style==='slam'?(p,d)=>{p.z+=d}:(p,d)=>{p.x+=d}),0,style)
 }
})
test('a run stops before whatever is in its way, a pair of leaps starts again where it came down, and all go home',()=>{
 const m=newTemper(0,{style:'charge'});for(let t=0;t<manners.charge.wait+.2;t+=1/60)prowl(m,t,{x:0,z:0},{x:0,z:3},true,(x,z)=>z<4)
 assert.ok(m.aim.z>3&&m.aim.z<=4.01)
 const w=newTemper(0,{style:'twice'}),here={x:0,z:0};let first,t=0;for(;t<9&&!w.again;t+=1/60)prowl(w,t,here,{x:0,z:3},true);first={...w.from};assert.ok(first.z>2)
 let was=stands(w,here,prowlPose(w,t).out);for(;t<12;t+=1/60){prowl(w,t,here,{x:3,z:3},!w.again);const p=stands(w,here,prowlPose(w,t).out);assert.ok(Math.hypot(p.x-was.x,p.z-was.z)<.5,'no jump at '+t);was=p;if(w.phase==='calm')break}
 assert.deepEqual(was,here)
})
test('every defeat ends with nothing left, and everybody sees the same one',()=>{
 for(const [fall,long] of Object.entries(fallTimes)){const blow={shove:.4,lift:.2,push:.8,weight:1,fatal:true,fall};assert.equal(reelAt(long+.09,blow).size,0);let was=reelAt(.09,blow);for(let a=.09;a<long+.08;a+=1/60){const r=reelAt(a,blow);for(const k of ['back','side','up'])assert.ok(Math.abs(r[k]-was[k])<.4,fall+' '+k+' '+a);was=r}}
 assert.equal(fallOf(5,2,false,false),fallOf(5,2,false,false));assert.equal(fallOf(1,0,true,true),'grand')
 assert.equal(new Set(Array.from({length:30},(_,i)=>fallOf(i,0,i%2>0,i===17))).size,6)
})
test('what friends are told of a fight is small, checked and sent only when something happened',()=>{
 const fight={at:[[3,1,0,0,.2,4,5]],hp:[3,7,4],ouch:[2,1,-1]};assert.ok(validFight(fight))
 for(const bad of [null,[],{x:1},{at:[]},{at:[[99,1,0,0,0,0,0]]},{hp:[1,2]},{ouch:[1,9,1]},{at:[[1,1,0,0,9,0,0]]}])assert.equal(validFight(bad),false,JSON.stringify(bad))
 const later=structuredClone(fight);later.at[0][4]=.4;later.at[0][5]=4.3;assert.deepEqual(fightKey(later),fightKey(fight));assert.deepEqual(fightStill(later),fightStill(fight))
 later.at[0][3]=1;assert.notDeepEqual(fightKey(later),fightKey(fight))
 const pose={role:0,zone:'lava',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0,tool:'sword',fight};assert.deepEqual(readPose(publicPose(pose),1).fight,fight)
 assert.equal(readPose({...publicPose(pose),fight:{at:1}},1),null)
})
