import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {villagerMotion} from '../../src/world/residents/life/villager-motion.ts'
import {relativeRunAir,runCloth} from '../../src/render/residents/club/run-cloth.ts'
import {groupRunGuestAt,groupRunTiming,runners} from '../../src/world/residents/club/group-run.ts'
import {clubAt,clubStay} from '../../src/world/residents/club/days.ts'
import {selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'
test('run gait alternates grounded support and brief flight with raised soles, then settles at rest',()=>{
 const pose=villagerMotion(.18,.31,.24);let flight=0,support=0,maxLift=0
 for(let i=0;i<180;i++){
  const now=pose(i/60,0,i/20,0,1,false,false,true)
  const low=Math.min(...now.feet.map(f=>f.lift));maxLift=Math.max(maxLift,...now.feet.map(f=>f.lift))
  if(low>.001)flight++;else support++
  assert.ok(now.feet.every(f=>Number.isFinite(f.z)&&f.lift>=0))
 }
 assert.ok(flight>10&&support>80&&maxLift>.10,{flight,support,maxLift})
 for(let i=180;i<255;i++)pose(i/60,0,179/20,0,0,false,false,true)
 assert.ok(pose(4.3,0,179/20,0,0,false,false,true).feet.every(f=>f.lift===0))
})
test('relative air pressure and curvature vary with speed/heading while hoist remains fixed',()=>{
 const a=relativeRunAir(0,.8,10),b=relativeRunAir(Math.PI,.8,10),calm=relativeRunAir(0,0,10)
 assert.notDeepEqual(a,b);assert.ok(a.pressure>calm.pressure)
 const g=new T.PlaneGeometry(2.98,1.41,16,8),p=g.getAttribute('position'),uv=g.getAttribute('uv')
 runCloth(g,2.98,1.41,.55,10,.8,1,a);const first=Array.from(p.array)
 runCloth(g,2.98,1.41,.55,10,.8,1,b);const second=Array.from(p.array)
 assert.notDeepEqual(first,second)
 for(let i=0;i<p.count;i++)if(uv.getX(i)===1)assert.deepEqual(first.slice(i*3,i*3+3),second.slice(i*3,i*3+3))
})
test('two invited guest slots stay in checked terrain and separated during the actual two laps',()=>{
 selectHillHamlet(4)
 try{
  const staying=clubStay*3,timing=groupRunTiming(staying)
  for(let t=timing.run+.1;t<timing.rest;t+=.2){
   const a=groupRunGuestAt(t,staying,0),b=groupRunGuestAt(t,staying,1)
   assert.ok(a&&b&&Math.hypot(a.x-b.x,a.z-b.z)>3.2)
   for(const id of runners){const c=clubAt(id,t);assert.ok(Math.hypot(a.x-c.x,a.z-c.z)>3.2)}
  }
  assert.equal(groupRunGuestAt(timing.rest,staying),undefined)
 }finally{selectHillHamlet(0)}
})
import {safeRunTail} from '../../src/render/residents/club/run-cloth.ts'
import {runningFlag} from '../../src/render/residents/club/running-flag.ts'
import {clubModel} from '../../src/render/residents/club/model.ts'
import {playerRunFlagPilot} from '../../src/render/residents/club/player-run-flag-pilot.ts'
test('world wind minus velocity sends both actual flags backwards on opposite headings and bends with crosswind',()=>{
 const rig=clubModel(new T.Group(),'beomjin')
 const player=new T.Group(),arm=new T.Group(),socket=new T.Group()
 player.add(arm);arm.add(socket);socket.name='held-tool';socket.visible=false
 const check=(root,name,t)=>{
  root.updateMatrixWorld(true)
  const mesh=root.getObjectByName(name),pos=mesh.geometry.getAttribute('position'),uv=mesh.geometry.getAttribute('uv')
  let pin=new T.Vector3(),tail=new T.Vector3(),n=0,m=0
  for(let i=0;i<pos.count;i++){
   const p=mesh.localToWorld(new T.Vector3().fromBufferAttribute(pos,i))
   if(uv.getX(i)===1){pin.add(p);n++}
   if(uv.getX(i)===0){tail.add(p);m++}
  }
  pin.multiplyScalar(1/n);tail.multiplyScalar(1/m)
  const d=tail.sub(pin),heading=new T.Vector3(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y))
  assert.ok(d.dot(heading)<-1.5,JSON.stringify({name,t,yaw:root.rotation.y,delta:d.toArray()}))
  return d
 }
 const directions=[]
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const calm=relativeRunAir(yaw,1,10,{x:0,z:0})
  assert.equal(calm.localZ,-3);assert.equal(Math.abs(calm.localX),0)
  assert.ok(safeRunTail(calm).z<-.9)
  rig.root.rotation.y=yaw;rig.animate(1,1,false);runningFlag(rig,1,true)
  player.rotation.y=yaw;playerRunFlagPilot(player,1,true,1)
  directions.push(check(rig.root,'dkrc-running-cloth',1));check(player,'dkrc-blue-cloth',1)
 }
 assert.ok(directions[0].z<-1.5&&directions[2].z>1.5)
 assert.ok(directions[1].x<-1.5&&directions[3].x>1.5)
 const out=relativeRunAir(0,1,10,{x:-.8,z:0}),inside=relativeRunAir(0,1,10,{x:.8,z:0})
 assert.ok(safeRunTail(out).x<safeRunTail(inside).x)
 const turn=relativeRunAir(0,.75,10,{x:0,z:0},{x:2.25,z:0})
 assert.equal(turn.localX,-2.25);assert.equal(turn.localZ,0);assert.equal(safeRunTail(turn).x,-1)
})