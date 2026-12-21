import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {trail} from '../../src/world/parade.ts'
import {movePetTeams} from '../../src/render/pet-trails.ts'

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
