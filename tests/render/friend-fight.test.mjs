import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {impact} from '../../src/render/combat/impact.ts'
import '../../src/render/combat/stage.ts'
import {fieldRig} from '../../src/render/monsters/monster.ts'
import {fieldMonster} from '../../src/world/monsters/field-monsters.ts'
import {wildMonster} from '../../src/world/monsters/roster.ts'
import {wildHealth} from '../../src/render/wildlife/wild-health.ts'
import {huntOverlay} from '../../src/render/monsters/hunt-overlay.ts'
import {validFight} from '../../src/world/combat/fight-pose.ts'

let now=9e6
const node=()=>({style:{},className:'',textContent:'',hidden:false,setAttribute(){},append(){},remove(){},classList:{toggle(){}}})
const page={createElement:node,createElementNS:node,getElementById:()=>node(),body:node()}
/** One screen: whoever plays on it at `me`, a friend, and one monster in between. */
function screen(armed,slot=0){
 const scene=new Scene(),me=friend(scene,false),pal=friend(scene,true),foe=new Group(),rank=fieldMonster('lava',slot),wild=wildMonster('lava',slot);scene.add(foe)
 const move=fieldRig(foe,'lava',rank),health=wildHealth(foe,false,rank.hp,rank.reach,rank.worth,{slot,style:wild.style,flies:false,boss:false,stout:false})
 const real=performance.now;globalThis.document=page;performance.now=()=>now
 const run=(seconds,each=()=>{})=>{for(let i=0;i<seconds*30;i++){
  now+=1000/30;const t=now/1000;foe.position.set(0,move(t,0),2);impact.after(foe)
  impact.duel({key:'lava/0',t,actor:me.root,armed,online:true,alone:false,ground:()=>0,notice(){}})
  me.animate(t,0,false,0,armed?'sword':'');pal.animate(t,0,false,0,'sword');scene.updateMatrixWorld(true);each()
 }}
 return {me,pal,foe,health,run,done(){impact.duel();performance.now=real;delete globalThis.document}}
}
/** Everything that is told in a fight of a few seconds, as it would travel. */
function record(){
 const s=screen(true),said=[]
 try{s.run(12,()=>{const r=impact.report();said.push(r&&JSON.parse(JSON.stringify(r)))});return said}finally{s.done()}
}
test('a fight is told as valid reports: the attack, its fixed mark and the blow taken',()=>{
 const said=record().filter(Boolean)
 assert.ok(said.length);for(const r of said)assert.ok(validFight(r),JSON.stringify(r))
 assert.ok(said.some(r=>r.at?.[0][3]===0)&&said.some(r=>r.at?.[0][3]===1)&&said.some(r=>r.ouch))
})
test('the friend sees the same attack go for the one it is aimed at, and the same blow',()=>{
 const said=record(),s=screen(false)
 try{
  s.me.root.position.set(20,0,0);let i=0,out=0,hit=false
  // Only every fourth report arrives.
  s.run(12,()=>{if(i++%4===0)impact.friend(s.pal.root,said[i]);out=Math.max(out,2-s.foe.position.z);hit||=impact.hurting(s.pal.root)})
  assert.ok(out>.6,'it leaps at the friend, '+out);assert.ok(hit)
  assert.equal(impact.hurting(s.me.root),false);assert.equal(impact.dizzy(),0)
 }finally{s.done()}
})
test("a friend's blow shows before the server answers, and is forgotten when nothing confirms it",()=>{
 const s=screen(false),row={hp:s.health.maxHp,generation:3},draw=huntOverlay({entry:()=>row,fresh:()=>true})
 try{
  const show=()=>draw('lava',0,0,s.foe,s.health)
  s.run(.1,show);assert.equal(s.health.hp,s.health.maxHp)
  impact.friend(s.pal.root,{hp:[0,3,2]});s.run(.1,show);assert.equal(s.health.hp,2)
  impact.friend(s.pal.root,{hp:[0,2,1]});s.run(.1,show);assert.equal(s.health.hp,2,'another life of this monster')
  s.run(5,show);assert.equal(s.health.hp,s.health.maxHp)
  row.hp=0;show();assert.ok(s.foe.visible,'goes down before our eyes');s.run(3,show);assert.equal(s.foe.visible,false)
 }finally{s.done()}
})
