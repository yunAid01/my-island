import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {trail} from '../../src/world/park/parade.ts'
import {movePetTeams} from '../../src/render/pets/pet-trails.ts'

function team(n,side){
 const pets=Array.from({length:n},()=>({
  root:new Group(),steps:0,
  move(_time,distance){this.steps+=distance}
 }))
 return {follow:trail(side,n),pets}
}

test('casting pauses only the angler’s pets, even if the other player arrives mid-cast',()=>{
 for(const active of [0,1]){
  const teams=[team(3,-1),team(2,1)]
  const players=[{root:new Group()},{root:new Group()}]
  const peer=players[1-active].root
  peer.visible=false
  const frame={key:'home/0',active,casting:false,dt:1/60,elapsed:1/60,t:0,floor:()=>0}
  const step=()=>{frame.t+=frame.dt;movePetTeams(teams,players,frame)}
  step()
  // Start casting mid-stride, before the pets have settled on the trail.
  const angler=players[active].root
  for(let n=0;n<20;n++){
   angler.position.x+=.08
   step()
  }
  const before=teams[active].pets.map(p=>p.root.position.clone())
  const atCast=teams[active].pets.map(p=>p.steps)
  assert.ok(atCast.every(steps=>steps>0))
  frame.casting=true
  peer.visible=true
  peer.position.set(15,0,7)
  step()
  for(const p of teams[1-active].pets){
   assert.ok(p.root.position.distanceTo(peer.position)>1,'no overlap with the owner')
   assert.ok(p.root.position.distanceTo(peer.position)<4,'newly visible pets must arrive with their owner')
  }
  for(let n=0;n<96;n++){
   peer.position.x+=.065
   step()
  }
  for(const p of teams[1-active].pets)assert.ok(p.steps>4,'the walking team keeps moving')
  teams[active].pets.forEach((p,i)=>{
   assert.deepEqual(p.root.position,before[i])
   assert.equal(p.steps,atCast[i])
  })
  frame.casting=false
  for(let n=0;n<60;n++){
   angler.position.x+=.08
   step()
  }
  teams[active].pets.forEach((p,i)=>assert.ok(p.steps>atCast[i]+1,'the angler can walk away after fishing'))
 }
})

test('idle companions greet and reply without changing trail, then movement and explicit activities take priority',()=>{
 const roots=[new Group(),new Group()],seen=[[],[]],petModels=roots.map((root,i)=>({root,move(_t,distance,_dt,pose){seen[i].push({distance,pose})}}))
 roots[1].name='dragon';let ready=true;petModels[1].socialReady=()=>ready
 let distance=0,offset=0
 const teams=[{pets:petModels,follow:()=>[{x:offset+1.1,y:0,z:0,yaw:0,distance},{x:offset+2.5,y:0,z:0,yaw:0,distance}]}]
 const owner=new Group(),players=[{root:owner}],frame={key:'home/0',active:0,casting:false,dt:1/60,elapsed:1/60,t:0,floor:()=>0}
 const step=(n=1)=>{for(let j=0;j<n;j++){frame.t+=frame.dt;movePetTeams(teams,players,frame)}}
 step(315)
 assert.ok(seen[0].some(c=>c.pose),'first pet asks to play')
 assert.ok(Math.abs(roots[0].rotation.y-Math.PI/2)<.1,'first pet faces companion')
 assert.ok(Math.abs(roots[1].rotation.y+Math.PI/2)<.1,'companion turns to answer')
 step(55);assert.ok(seen[1].some(c=>c.pose),'dragon answers after partner')
 assert.deepEqual(roots.map(r=>r.position.toArray()),[[1.1,.008,0],[2.5,.008,0]])
 owner.position.x+=.08;offset=.08;distance=.08;step();assert.equal(seen[0].at(-1).pose,undefined);assert.equal(seen[1].at(-1).pose,undefined)
 distance=0;frame.casting=true;step(400);assert.equal(seen[0].at(-1).pose,undefined)
 frame.casting=false;ready=false;step(350);assert.equal(seen[1].at(-1).pose,undefined,'explicit care or fly mode suppresses dragon social cue')
 frame.staying=r=>r===roots[0];const calls=seen[0].length;step(360);assert.equal(seen[0].length,calls,'nursery pet is not animated by following team')
 frame.staying=undefined;frame.dance=()=>({explicit:true});step();assert.deepEqual(seen[0].at(-1).pose,{explicit:true});assert.deepEqual(seen[1].at(-1).pose,{explicit:true})
})

test('the actual Boksul and YongYong rigs give staggered paw gestures while staying on their original spots',async()=>{
 const {Scene}=await import('three'),{petModel}=await import('../../src/render/pets/pet-model.ts')
 const scene=new Scene(),boksul=petModel(scene,'boksul'),dragon=petModel(scene,'dragon'),owner=new Group()
 const teams=[{pets:[boksul,dragon],follow:()=>[{x:1.1,y:0,z:0,yaw:0,distance:0},{x:2.5,y:0,z:0,yaw:0,distance:0}]}]
 const frame={key:'home/0',active:0,casting:false,dt:1/60,elapsed:1/60,t:0,floor:()=>0}
 let boksulWave=0,dragonWave=0
 const arm=boksul.root.getObjectByName('left-arm'),wing=dragon.root.getObjectByName('wing-right')
 for(let i=0;i<390;i++){
  frame.t+=frame.dt;movePetTeams(teams,[{root:owner}],frame)
  if(frame.t>4.65&&frame.t<5.35)boksulWave=Math.max(boksulWave,Math.abs(arm.rotation.x))
  if(frame.t>5.45&&frame.t<6.35)dragonWave=Math.max(dragonWave,Math.abs(wing.rotation.x))
 }
 assert.ok(boksulWave>.75,'the actual existing paw moves');assert.ok(dragonWave>.45,'the actual dragon shoulder replies')
 assert.deepEqual(boksul.root.position.toArray(),[1.1,.008,0]);assert.deepEqual(dragon.root.position.toArray(),[2.5,.008,0])
 dragon.mode('fly');assert.equal(dragon.socialReady(),false);dragon.mode('walk');dragon.react('pet');assert.equal(dragon.socialReady(),false)
})
