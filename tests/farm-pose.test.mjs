import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/talk/pair.ts'

const pose={role:2,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'harvest',age:3.1,crop:5}
test('late farm frames and crop identity survive visitor filtering',()=>{
 const packet=publicPose(pose)
 assert.equal(packet.crop,5)
 assert.ok(readPose(packet,0))
 assert.ok(readPose({...packet,action:'dig',crop:undefined},0))
 assert.ok(readPose({...packet,action:'water',crop:undefined,age:2.07},0))
 for(const crop of [-1,7,1.2,'0',null])assert.equal(readPose({...pose,crop},0),null)
 for(const action of ['dig','water','plant',''])assert.equal(readPose({...pose,action,age:1},0),null)
 assert.equal(readPose({...pose,age:3.6},0),null)
 assert.equal(readPose({...pose,action:'',age:2.3,crop:undefined},0),null)
})
