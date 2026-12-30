import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {commonFarmObstacle} from '../../../../src/world/farming/common-farm-obstacle.ts'
import {commonFarmMotion,workDuration} from '../../../../src/world/farming/farm-motion.ts'
import {publicPose,readPose} from '../../../../src/world/talk/pair.ts'
test('persisted decor footprint and private crop are blocked on their own terrain only',()=>{
 const home=settlement(null)
 home.decor=[['bench',-30,-39,0]]
 home.freePlots=[{region:'home',seed:0,x:-27,z:-39,dug:true,crop:1,watered:-1}]
 const blocked=commonFarmObstacle([home],'home',0)
 assert(blocked(-30,-39));assert(blocked(-27,-39));assert(!blocked(-24,-39))
 assert(!commonFarmObstacle([home],'ice',0)(-30,-39))
})
test('confirmed common actions expose valid public motion for all four roles, never private plot data',()=>{
 for(const op of ['dig','plant','water','harvest','restore','expand']){
  assert.equal(commonFarmMotion(op,false,3),undefined)
  const accepted=commonFarmMotion(op,true,3)
  for(let role=0;role<4;role++){
   const pose=publicPose({role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,age:workDuration(accepted.action)/2,
    ...accepted,plot:0,garden:8,decor:[['bench',1,2,0]]})
   assert.equal(pose.plot,undefined);assert.equal(pose.garden,undefined);assert.equal(pose.decor,undefined)
   assert(readPose(pose,(role+1)%4))
   assert.equal(pose.crop,op==='harvest'?3:undefined)
  }
 }
})
