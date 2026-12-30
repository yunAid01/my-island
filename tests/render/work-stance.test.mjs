import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {workStance} from '../../src/world/forge/work-stance.ts'
test('farm animation contacts the same crop from every side, on either character',()=>{
 const target={x:7,z:-4},center=new Vector3(target.x,.18,target.z)
 for(const park of [false,true]){
  const actor=friend(new Scene(),park),root=actor.root
  for(const yaw of [0,.81,Math.PI/2,Math.PI,-Math.PI/2,-2.4]){
   const stance=workStance({x:target.x-1.34*Math.sin(yaw),z:target.z-1.34*Math.cos(yaw)},target,1.34)
   root.position.set(stance.x,0,stance.z)
   root.rotation.y=stance.yaw
   for(const action of ['dig','plant','harvest','water']){
    actor.animate(.9,0,false)
    actor.work(action,.9)
    root.updateMatrixWorld(true)
    if(action==='dig'){
     const tip=root.getObjectByName('working-shovel').localToWorld(new Vector3(0,0,1.22))
     assert.ok(tip.distanceTo(center)<.12,action+' '+yaw)
    }else if(action==='water'){
     assert.ok(root.getObjectsByProperty('name','watering-drop').some(d=>d.visible&&d.getWorldPosition(new Vector3()).distanceTo(center)<.035),action+' '+yaw)
    }else{
     const pod=root.getObjectByName('farm-pod')
     assert.ok(pod.visible&&pod.getWorldPosition(new Vector3()).distanceTo(center)<.18,action+' '+yaw)
    }
   }
  }
 }
})
