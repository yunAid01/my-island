import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {angling} from '../../../src/render/fishing/angling/angling.ts'
import {netChoice} from '../../../src/render/fishing/angling/net-choice.ts'
import {readPose,publicPose} from '../../../src/world/talk/pair.ts'

const palm=new Vector3(0,-.291,0)
const arms=root=>root.getObjectByName('portrait-body').children.filter(o=>o.children.some(m=>m.geometry?.name.startsWith('player-hand-')))
const offPole=(pole,arm)=>{const p=pole.worldToLocal(arm.localToWorld(palm.clone()));return Math.hypot(p.x,p.y)}

test('the fish net is held by both hands, the insect net by one',()=>{
 for(const park of [false,true]){
  const {root,animate}=friend(new Scene(),park)
  for(let i=0;i<12;i++)for(const tool of ['net','bugnet']){
   animate(i/9,i%2,false,.05,tool);root.updateMatrixWorld(true)
   const grip=root.getObjectByName('held-tool'),[right,left]=arms(root)
   assert.ok(offPole(grip,right)<1e-6)
   assert.equal(offPole(grip,left)<1e-6,tool==='net')
  }
 }
})

test('both hands stay on the pole through the scoop, and an insect brings out the light net',()=>{
 const scene=new Scene(),{root,animate,cast}=friend(scene,false),draw=angling(scene)
 for(const insect of [undefined,0])for(let t=.02;t<.68;t+=.03){
  animate(t,0,false,0,'net');cast({phase:'caught',seconds:t,net:true,level:.24,distance:1.6,insect})
  draw(root,'caught',t,.24,0,1.6,'귤빛돔',true,insect);scene.updateMatrixWorld(true)
  const scoop=scene.getObjectByName('net-handle'),bug=scene.getObjectByName('bugnet-handle')
  assert.equal(scoop.visible,insect===undefined);assert.equal(bug.visible,insect===0)
  const [right,left]=arms(root)
  assert.ok(offPole(scoop.visible?scoop:bug,right)<1e-6)
  if(scoop.visible)assert.ok(offPole(scoop,left)<1e-6,'left hand at '+t)
 }
})

test('each net catches only its own kind, and the wrong one is swapped first',()=>{
 const held=[],ctx={holdNet:t=>held.push(t),notice(){}};let swept=0
 const press=(tool,bug,shallow)=>netChoice(tool,bug,shallow,ctx,()=>swept++).run()
 press('net',true,false);assert.deepEqual([held.splice(0),swept],[['bugnet'],0])
 press('bugnet',false,true);assert.deepEqual([held.splice(0),swept],[['net'],0])
 press('bugnet',true,false);assert.deepEqual([held.splice(0),swept],[[],1])
 press('bugnet',false,false);assert.deepEqual([held,swept],[[],1])
})

test('friends receive the insect net and its colour',()=>{
 const gear='000002',pose={role:1,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,age:0,wave:false,action:'',tool:'bugnet',gear}
 const seen=readPose(JSON.parse(JSON.stringify(publicPose(pose))),0)
 assert.equal(seen?.tool,'bugnet');assert.equal(seen.gear,gear)
})
