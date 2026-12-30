import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
const node=()=>({style:{},className:'',textContent:'',hidden:false,setAttribute(){},append(){},remove(){},classList:{toggle(){}}})
const page={createElement:node,createElementNS:node,getElementById:()=>node(),body:node()}
const {friend}=await import('../../src/render/people/friends.ts')
const {impact}=await import('../../src/render/combat/impact.ts')
await import('../../src/render/combat/stage.ts')
const {fieldRig}=await import('../../src/render/monsters/monster.ts')
const {fieldMonster}=await import('../../src/world/monsters/field-monsters.ts')
const {wildHealth}=await import('../../src/render/wildlife/wild-health.ts')

function field(armed){
 const scene=new Scene(),me=friend(scene,false),pal=friend(scene,true),foe=new Group(),rank=fieldMonster('lava',0),notices=[]
 scene.add(foe);pal.root.position.x=30
 const move=fieldRig(foe,'lava',rank),health=wildHealth(foe,false,rank.hp,rank.reach);let hits=0,now=5e6
 const real=performance.now;globalThis.document=page;performance.now=()=>now
 function run(seconds,each=()=>{}){
  for(let i=0;i<seconds*30;i++){
   now+=1000/30;const t=now/1000
   foe.position.set(0,move(t,0),2.4);impact.after(foe)
   if(impact.duel({key:'lava'+armed,t,actor:me.root,armed,online:true,alone:true,ground:()=>0,notice:x=>notices.push(x)}))hits++
   me.animate(t,0,false,0,armed?'sword':'');pal.animate(t,0,false,0,'');scene.updateMatrixWorld(true);each()
  }
 }
 return {me,pal,foe,health,notices,run,hits:()=>hits,done(){impact.duel();performance.now=real;delete globalThis.document}}
}
test('an armed hunter who stands still is struck five times, sits dizzy, and gets up beside a friend',()=>{
 const f=field(true)
 try{
  f.health.hit(1);f.run(40,()=>{if(impact.dizzy())f.stop=true})
  assert.ok(f.stop);assert.equal(f.hits()>=5,true);assert.ok(f.notices[0].includes('어질어질'))
  while(!impact.dizzy())f.run(1)
  assert.equal(impact.sway({x:1,z:0,fall:false,message:''}).fall,true)
  assert.equal(f.health.hp,f.health.maxHp,'the monster gets its breath back')
  f.run(1.6);assert.ok(f.me.root.getObjectByName('woozy-stars').visible)
  f.pal.root.position.set(1,0,0);f.run(.2)
  assert.equal(impact.dizzy(),0);assert.ok(f.notices.at(-1).includes('친구'));assert.equal(f.me.root.getObjectByName('woozy-stars').visible,false)
 }finally{f.done()}
})
test('nobody is attacked without a weapon in hand, and a friend who fell sits up with stars',()=>{
 const f=field(false)
 try{
  f.run(12);assert.equal(f.hits(),0)
  f.run(2,()=>{f.pal.root.rotation.z=Math.max(.2,f.pal.root.rotation.z)})
  assert.ok(f.pal.root.getObjectByName('woozy-stars').visible);assert.equal(f.pal.root.getObjectByName('portrait-body').position.y<-.2,true)
  f.pal.root.rotation.z=0;f.run(.1);assert.equal(f.pal.root.getObjectByName('woozy-stars').visible,false)
 }finally{f.done()}
})
