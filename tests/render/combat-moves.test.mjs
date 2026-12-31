import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {posedMove} from '../../src/render/combat/move-pose.ts'
import {strikeFrame} from '../../src/render/combat/stage.ts'
import {impact} from '../../src/render/combat/impact.ts'
import {monster} from '../../src/render/monsters/monster.ts'
import {wildHealth} from '../../src/render/wildlife/wild-health.ts'
import {moves,movesOf,nextMove,styleOf} from '../../src/world/combat/moves.ts'
import {carriedOn,contact,drawnAge,hitStop,moveLength,paced,swingTime} from '../../src/world/combat/beat.ts'
import {publicFight,validFight} from '../../src/world/combat/fight-pose.ts'
import {reelAt,reelLength,still} from '../../src/world/combat/reel.ts'

const length={sword:1.32,spear:1.9}
function rig(park=false){
 const scene=new Scene(),actor=friend(scene,park),root=actor.root
 const body=root.getObjectByName('portrait-body'),head=root.getObjectByName('portrait-head'),grip=root.getObjectByName('held-tool')
 const arms=body.children.filter(o=>Math.abs(o.position.x)===.377),legs=body.children.filter(o=>Math.abs(o.position.x)===.18&&o.position.y===.4)
 assert.ok(arms.length===2&&legs.length===2)
 const fighter={body,head,arms,legs,limbs:actor.limbs,grip}
 const tip=weapon=>grip.localToWorld(new Vector3(0,0,length[weapon]))
 function pose(move,age){
  actor.animate(2,0,false,0,move.weapon)
  posedMove(fighter,move,age,{step:0,side:0,rise:0,dip:0});root.updateMatrixWorld(true)
  return tip(move.weapon)
 }
 return {scene,actor,root,head,arms,grip,fighter,pose,tip}
}

const styles=['sword','spear','lava','amazon','desert','moon','sky','ice','deep','squirrel'],relicOf=s=>s==='sword'||s==='spear'?undefined:s
test('every weapon has at least five moves of its own, and quick strokes run through all of them',()=>{
 for(const weapon of styles){
  const count=movesOf(weapon).length,seen=new Set();assert.ok(count>=5)
  let last;for(let i=0;i<count;i++){const index=nextMove(weapon,last,i*.8);seen.add(index);last={index,at:i*.8}}
  assert.equal(seen.size,count)
 }
 assert.equal(new Set(moves.map(m=>m.id)).size,moves.length);assert.equal(new Set(moves.map(m=>m.name)).size,moves.length)
 assert.equal(styleOf('sword','lava'),'lava');assert.equal(styleOf('spear','lava'),'spear');assert.equal(styleOf('sword',''),'sword')
})

test('every move bites straight ahead on the shared beat, keeps the grip in the mitten, clears the face and returns to rest',()=>{
 for(const park of [false,true])for(const move of moves){
  const {pose,root,grip,arms,head,fighter}=rig(park),rest=pose(move,0),bite=pose(move,contact)
  assert.ok(Math.abs(bite.x)<.55&&bite.z>1.55,move.id+' '+bite.toArray())
  for(let i=0;i<=39;i++){
   const end=pose(move,i*.02),palm=grip.getWorldPosition(new Vector3()),face=head.getWorldPosition(new Vector3())
   if(move.both&&i<39&&i*.02>move.keys[0].t){const other=grip.worldToLocal(arms[1].localToWorld(new Vector3(0,-.291,0)));assert.ok(Math.hypot(other.x,other.y)<.06,move.id+' '+i+' both mittens on the shaft')}
   assert.ok(palm.distanceTo(arms[0].localToWorld(new Vector3(0,-.291,0)))<1e-6)
   for(let j=0;j<=12;j++){const near=palm.clone().lerp(end,j/12).distanceTo(face);assert.ok(near>.6*Math.min(1,fighter.body.scale.x,fighter.body.scale.y),move.id+' '+i+' '+j+' '+near.toFixed(2))}
   assert.ok(end.y>-.02,move.id+' '+i+' stays above the ground '+end.y.toFixed(2))
  }
  assert.ok(rest.distanceTo(pose(move,moveLength))<1e-6)
  root.removeFromParent()
 }
})

test('the edge is inside the body it hits at the bite, whatever the move, distance or height',()=>{
 const real=performance.now;let now=1e6;performance.now=()=>now
 try{
  for(const style of styles)for(const [gap,lift] of [[1.5,0],[2.3,0],[2.2,1.2]]){
   const weapon=movesOf(style)[0].weapon,{scene,actor,root,fighter,tip}=rig()
   const model=new Group();scene.add(model);const walk=monster(model,'moon',lift?1:0);wildHealth(model,!!lift,6,.3)
   root.rotation.y=.7;root.position.set(3,0,-2)
   const place=t=>{model.position.set(3+Math.sin(.7)*gap,lift||walk(t,0),-2+Math.cos(.7)*gap);impact.after(model);scene.updateMatrixWorld(true)}
   for(let k=0;k<5;k++){
    now+=1200;place(now/1000)
    const started=now;let struck=false
    for(const age of [.02,.08,.14,.2,contact,.3,.36,.5,.7]){
     now=started+age*1000;actor.animate(2,0,false,0,weapon,relicOf(style));strikeFrame(root,fighter,weapon,age)
     if(age===contact){
      const box=new Box3().setFromObject(model.getObjectByName('monster-body'),true).expandByScalar(.1),end=tip(weapon)
      assert.ok(box.containsPoint(end),[style,movesOf(style)[k].id,gap,lift,end.toArray().map(v=>v.toFixed(2)),JSON.stringify(box)].join(' '))
     }
     if(age>contact){place(now/1000);if(Math.hypot(model.position.x-3,model.position.z+2)>gap+.1)struck=true}
    }
    assert.ok(struck,weapon+' '+k+' knocks it back')
   }
   now+=2000;place(now/1000)
   assert.ok(Math.abs(Math.hypot(model.position.x-3,model.position.z+2)-gap)<1e-6&&model.scale.x===1&&Math.abs(model.rotation.x)<1e-9)
  }
 }finally{performance.now=real}
})

test('a landed blow holds its breath without losing time, and the target finds its feet or is gone',()=>{
 assert.equal(drawnAge(contact+hitStop*.5,false),contact+hitStop*.5)
 assert.ok(drawnAge(contact+hitStop*.9,true)<contact+.03);assert.ok(Math.abs(drawnAge(moveLength,true)-moveLength)<1e-9)
 let last=0;for(let a=0;a<=moveLength;a+=.005){const d=drawnAge(a,true);assert.ok(d>=last-1e-9);last=d}
 const blow={shove:.7,lift:.2,push:.6,weight:1,fatal:false}
 assert.deepEqual(reelAt(-.1,blow),still);assert.deepEqual(reelAt(reelLength,blow),still)
 assert.ok(reelAt(hitStop*.5,blow).tall<.9);assert.ok(reelAt(.25,blow).back>.4)
 const out=reelAt(.55,{...blow,fatal:true});assert.ok(out.size<.3&&out.back>1)
})

test('one blow grows out of the last one, and the figure comes back to rest by itself',()=>{
 const real=performance.now;let now=3e6;performance.now=()=>now
 try{
  for(const style of styles){
   const weapon=movesOf(style)[0].weapon,{actor,root,tip,head}=rig(),said=[];let last,most=0
   const frame=(age,move)=>{
    now+=1000/120;actor.animate(2,0,false,0,weapon,relicOf(style));if(age!==undefined){root.userData.move=move;actor.strike(weapon,age)}
    root.updateMatrixWorld(true);const at=head.getWorldPosition(new Vector3());const end=tip(weapon);if(last&&age===0)most=Math.max(most,at.distanceTo(last[0]),end.distanceTo(last[1]));last=[at,end];return end
   }
   const rest=frame()
   for(let k=0;k<5;k++){for(let s=0;s<swingTime;s+=1/120)frame(paced(s),k);said.push(tip(weapon))}
   assert.ok(most<.12,style+' never jumps between two blows '+most.toFixed(2))
   assert.ok(said.at(-1).distanceTo(rest)>.05,style)
   for(let i=0;i<40;i++)frame()
   assert.ok(tip(weapon).distanceTo(rest)<1e-6,style+' is back')
   root.removeFromParent()
  }
 }finally{performance.now=real}
})

test('friends are told which stroke it is and see it at the pace it has over there',()=>{
 impact.begin({userData:{}},'sword','moon');const {mv}=impact.report();assert.equal(mv,0)
 const me={userData:{}},order=[];for(let i=0;i<6;i++){impact.begin(me,'sword','moon');order.push(impact.report().mv)}
 assert.deepEqual(order,[0,1,2,3,4,0]);assert.ok(validFight({mv:4})&&!validFight({mv:-1})&&!validFight({mv:1.5})&&!validFight({mv:99}))
 assert.deepEqual(publicFight({mv:3}),{mv:3})
 const friendRoot=new Group();impact.friend(friendRoot,{mv:3});assert.equal(friendRoot.userData.move,3);impact.friend(friendRoot,undefined);assert.equal(friendRoot.userData.move,undefined)
 for(const from of [0,.05,.2])for(const s of [0,.1,.2,.3])assert.ok(Math.abs(carriedOn(paced(from),s)-paced(from+s))<1e-9)
})
