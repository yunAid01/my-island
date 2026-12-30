import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {posedMove} from '../../src/render/combat/move-pose.ts'
import {strikeFrame} from '../../src/render/combat/stage.ts'
import {impact} from '../../src/render/combat/impact.ts'
import {monster} from '../../src/render/monsters/monster.ts'
import {wildHealth} from '../../src/render/wildlife/wild-health.ts'
import {moves,movesOf,nextMove} from '../../src/world/combat/moves.ts'
import {contact,drawnAge,hitStop,moveLength} from '../../src/world/combat/beat.ts'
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

test('sword and spear each have at least five moves, and quick strokes run through all of them',()=>{
 for(const weapon of ['sword','spear']){
  const count=movesOf(weapon).length,seen=new Set();assert.ok(count>=5)
  let last;for(let i=0;i<count;i++){const index=nextMove(weapon,last,i*.8);seen.add(index);last={index,at:i*.8}}
  assert.equal(seen.size,count)
 }
 assert.equal(new Set(moves.map(m=>m.id)).size,moves.length)
})

test('every move bites straight ahead on the shared beat, keeps the grip in the mitten, clears the face and returns to rest',()=>{
 for(const park of [false,true])for(const move of moves){
  const {pose,root,grip,arms,head}=rig(park),rest=pose(move,0),bite=pose(move,contact)
  assert.ok(Math.abs(bite.x)<.55&&bite.z>1.55,move.id+' '+bite.toArray())
  for(let i=0;i<=39;i++){
   const end=pose(move,i*.02),palm=grip.getWorldPosition(new Vector3()),face=head.getWorldPosition(new Vector3())
   assert.ok(palm.distanceTo(arms[0].localToWorld(new Vector3(0,-.291,0)))<1e-6)
   for(let j=0;j<=12;j++){const near=palm.clone().lerp(end,j/12).distanceTo(face);assert.ok(near>.6,move.id+' '+i+' '+j+' '+near.toFixed(2))}
   assert.ok(end.y>-.02,move.id+' '+i+' stays above the ground '+end.y.toFixed(2))
  }
  assert.ok(rest.distanceTo(pose(move,moveLength))<1e-6)
  assert.ok(rest.distanceTo(pose(move,moveLength-.01))<.06,move.id)
  root.removeFromParent()
 }
})

test('the edge is inside the body it hits at the bite, whatever the move, distance or height',()=>{
 const real=performance.now;let now=1e6;performance.now=()=>now
 try{
  for(const weapon of ['sword','spear'])for(const [gap,lift] of [[1.5,0],[2.3,0],[2.2,1.2]]){
   const {scene,actor,root,fighter,tip}=rig()
   const model=new Group();scene.add(model);const walk=monster(model,'moon',lift?1:0);wildHealth(model,!!lift,6,.3)
   root.rotation.y=.7;root.position.set(3,0,-2)
   const place=t=>{model.position.set(3+Math.sin(.7)*gap,lift||walk(t,0),-2+Math.cos(.7)*gap);impact.after(model);scene.updateMatrixWorld(true)}
   for(let k=0;k<5;k++){
    now+=1200;place(now/1000)
    const started=now;let struck=false
    for(const age of [.02,.08,.14,.2,contact,.3,.36,.5,.7]){
     now=started+age*1000;actor.animate(2,0,false,0,weapon);strikeFrame(root,fighter,weapon,age)
     if(age===contact){
      const box=new Box3().setFromObject(model.getObjectByName('monster-body'),true).expandByScalar(.1),end=tip(weapon)
      assert.ok(box.containsPoint(end),[weapon,k,gap,lift,end.toArray().map(v=>v.toFixed(2)),JSON.stringify(box)].join(' '))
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
