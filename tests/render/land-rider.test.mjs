import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Quaternion} from 'three'
import {friend} from '../../src/render/people/friends.ts'

test('riders turn and pedal without moving their ground anchor or losing contact',()=>{
 for(const park of [true,false]){
  const rider=friend(new Scene(),park),root=rider.root
  root.position.set(17.32,3.75,8.33)
  root.rotation.y=park?.81:-2.5
  const origin=root.position.clone(),heading=root.quaternion.clone()
  const body=root.getObjectByName('portrait-body')
  const world=(x,y,z)=>root.localToWorld(new Vector3(x,y,z))
  const close=(a,b)=>assert.ok(a.distanceTo(b)<1e-6)
  for(const kind of ['bike','motorbike','car','tank','dragon']){
   const seat=kind==='dragon'?2.1:.86
   for(let i=0;i<20;i++){
    const phase=Math.PI*i/10,steering=Math.sin(phase)
    rider.animate(i/10,1,false,.05,'rod')
    rider.landPose(kind,{seat,phase:()=>phase},i/10,steering)
    close(root.position,origin)
    assert.ok(root.quaternion.equals(heading))
    assert.ok(!root.getObjectByName('held-tool').visible)
    close(body.localToWorld(new Vector3(0,.4,0)),world(0,seat,0))
    const rig=root.getObjectByName('riding-limbs')
    assert.ok(rig.visible)
    const hands=rig.getObjectsByProperty('name','mitt')
    const shoes=rig.getObjectsByProperty('name','shoe')
    assert.equal(hands.length,2)
    assert.equal(shoes.length,2)
    for(const [j,s] of [-1,1].entries()){
     const turn=kind==='car'?-.36*steering:kind==='motorbike'||kind==='bike'?.26*steering:0
     const y=kind==='car'?s*.37*Math.sin(turn):0
     const z=kind==='car'?0:-s*.37*Math.sin(turn)
     close(hands[j].getWorldPosition(new Vector3()),world(s*.37*Math.cos(turn),seat+.326+y,.472+z))
     const foot=shoes[j].localToWorld(new Vector3(0,-.5,0))
     if(kind==='bike')close(foot,world(s*.32,seat-.354-.126*s*Math.cos(phase),.215-.126*s*Math.sin(phase)))
     if(kind==='car'||kind==='motorbike')close(foot,world(s*.42,seat-.244,.389))
     if(kind==='dragon')close(foot,world(s*.42,seat-.372,.339))
    }
   }
  }
 }
})

test('land mounts can hand the same rig to a ferry, then back to walking',()=>{
 const rider=friend(new Scene(),false)
 rider.landPose('dragon',{seat:2.1},0,1)
 const body=rider.root.getObjectByName('portrait-body')
 const rig=rider.root.getObjectByName('riding-limbs')
 rider.ridePose(1,new Quaternion())
 assert.equal(body.position.length(),0)
 assert.ok(rig.visible)
 const boot=rig.getObjectByName('shoe').getWorldPosition(new Vector3())
 assert.ok(boot.distanceTo(new Vector3(-.42,.156,.339))<1e-6)
 rider.animate(2,0,false,0,'axe')
 assert.ok(!rig.visible)
 assert.ok(rider.root.getObjectByName('held-tool').visible)
 for(const foot of rider.root.getObjectsByProperty('name','stride-boot')){
  assert.ok(foot.parent.visible)
  assert.ok(Math.abs(foot.getWorldPosition(new Vector3()).y)<1e-6)
 }
})
