import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {starRun} from '../../src/render/monsters/star-run.ts'
import {coasterSight,parkSightCamera,viewObstruction} from '../../src/render/park/park-sight-camera.ts'
import {parkGoal} from '../../src/world/park/theme-park.ts'
test('outer coaster leaves actual teacup camera unobstructed without hiding the coaster',()=>{
 const scene=new Scene()
 starRun(scene)
 const supports=coasterSight(scene)
 assert.ok(supports.length>50)
 const p=parkGoal(11),player=new Vector3(p.x,.05,p.z),look=new Vector3(p.x,1,p.z-3.25)
 const eye=new Vector3(p.x,1+19*.64,look.z+19*1.02)
 const original=eye.clone(),camera=parkSightCamera(supports)
 const before=viewObstruction(eye,look,supports)+viewObstruction(eye,player.clone().add(new Vector3(0,1.15,0)),supports)
 assert.ok(before<.01,'coastal piers stay outside the teacup camera')
 for(let i=0;i<60;i++){eye.copy(original);camera.adjust(eye,look,player,1/60)}
 const after=viewObstruction(eye,look,supports)+viewObstruction(eye,player.clone().add(new Vector3(0,1.15,0)),supports)
 assert.ok(after<=before+.01,after+' vs '+before)
 assert.equal(scene.getObjectByName('star-run-track').visible,true)
})
