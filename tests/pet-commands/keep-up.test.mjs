import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {commandStage} from '../../src/render/pet-commands/stage.ts'
import {trail} from '../../src/world/park/parade.ts'
import {travelPetPose} from '../../src/world/pets/travel-pet-follow.ts'
import {advance} from '../../src/world/pet-commands/fetch.ts'
import {fetchAct} from '../../src/world/pet-commands/fetch-acts.ts'
import {vehicles} from '../../src/world/vehicles/garage.ts'

const dt=1/60,flat=()=>0,gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
test('when one pet shows its trick, the others who were playing are not left frozen',()=>{
 const stage=commandStage(),owner={x:0,z:3,yaw:0},chase={key:{},act:()=>({x:1.5,z:0,yaw:0,run:false,roll:0,hop:0})}
 const actors=[0,1].map(()=>({root:new T.Group(),move(){}}))
 for(let i=1;i<60;i++)stage.play(0,actors,owner,undefined,i*dt,dt,flat,[owner],chase)
 // The trick shows one of them in its own place, as petSkills does.
 const [star,other]=actors.map(a=>a.root)
 star.matrixAutoUpdate=false;star.userData.performing=true
 for(const slot of [0,1])stage.giveBack(slot)
 assert.equal(star.matrixAutoUpdate,false,'the performer keeps its stage')
 assert.equal(other.matrixAutoUpdate,true)
 other.position.set(9,0,9);other.updateMatrixWorld()
 assert.equal(other.matrixWorld.elements[12],9,'goes where its trail goes')
})
test('the team keeps up with every vehicle and is close again soon after a long lead',()=>{
 for(const [kind,{speed}] of Object.entries(vehicles)){
  const follow=trail(1,4),owner={x:0,z:0};let team
  for(let i=0;i<600;i++){owner.x+=5.6*speed*dt;team=follow(owner,'home',dt,flat)}
  for(const p of team)assert.ok(gap(p,owner)<11,`${kind}: ${gap(p,owner).toFixed(1)}`)
 }
})
test('friends’ and island pets caught behind a wall are back beside their owner within seconds',()=>{
 // A long fence between them, and an owner who stays within sight of it.
 const clear=(x,z)=>!(Math.abs(z)<.3&&Math.abs(x)<30),owner={x:0,z:3,yaw:0}
 let pose={x:0,z:-2,yaw:0,distance:0}
 for(let i=0;i<240;i++){owner.x=Math.sin(i*dt);pose=travelPetPose(owner,0,dt,clear,pose)}
 assert.ok(gap(pose,owner)<3,`${gap(pose,owner)}`)
})
test('a pet bringing the ball back catches an owner who walks on',()=>{
 const t={toy:'ball',start:0,first:0,from:{x:0,y:0,z:0},to:{x:0,y:0,z:-7}},owner={x:0,z:0,yaw:0},pos={x:0,z:-1},spots=[{...pos},{x:1,z:-1}]
 let chase={phase:'chase',since:0},now=0
 const pets=[pos,{x:1,z:-1}]
 while(chase.phase!=='give'&&chase.phase!=='done'&&now<30){
  // The owner sets off once the ball has been picked up.
  now+=dt;if(chase.phase==='back')owner.z+=5.6*dt
  pets.forEach((p,place)=>{
   const act=fetchAct(t,chase,{place,pos:p,spot:spots[place]},owner,now,flat),d=gap(act,p),step=Math.min(d,(act.speed??7.5)*dt)
   if(d>.001){p.x+=(act.x-p.x)/d*step;p.z+=(act.z-p.z)/d*step}
  })
  chase=advance(chase,t,pos,owner,now)
 }
 assert.equal(chase.phase,'give');assert.ok(now<9,`${now.toFixed(1)} s`)
 for(const p of pets)assert.ok(gap(p,owner)<4.5,`${gap(p,owner)}`)
})
