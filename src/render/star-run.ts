import * as T from 'three'
import {length,rail,run} from '../world/star-run.ts'
import {batch,box,group,shape} from './toys.ts'
import {cut} from './transport.ts'
import {carve} from './carvings.ts'
import type {friend} from './friends.ts'

const up=new T.Vector3(0,1,0),unit=new T.Vector3(0,0,1)
const gold=0xffbd46,coral=0xe13256,sea=0x157b87,midnight=0x273962,cream=0xfff4d1
const pipe=new T.CylinderGeometry(1,1,1,8),beam=new T.BoxGeometry(),sides=[-1,1]
function frame(d:number){
 const {x,y,z,dx,dy,dz,roll}=rail(d)
 const forward=new T.Vector3(dx,dy,dz).normalize()
 const right=up.clone().cross(forward).normalize()
 const normal=forward.clone().cross(right)
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,normal,forward))
 q.multiply(new T.Quaternion().setFromAxisAngle(unit,roll))
 const center=new T.Vector3(x,y,z)
 const local=(x:number,y:number,z=0)=>new T.Vector3(x,y,z).applyQuaternion(q).add(center)
 return {center,local,q}
}
function strut(root:T.Group,c:number,a:T.Vector3,b:T.Vector3,r:number){
 const axis=b.clone().sub(a),p=a.clone().lerp(b,.5)
 const part=shape(root,pipe,c,p.x,p.y,p.z,r,axis.length(),r)
 part.quaternion.setFromUnitVectors(up,axis.normalize())
}
function course(parent:T.Scene){
 const root=group(parent)
 root.name='star-run-track'
 const rails=[-.56,.56,0],spine=rails.map(()=>[] as T.Vector3[])
 const n=Math.ceil(length/.86)
 for(let i=0;i<n;i++){
  const {center,local,q}=frame(i*length/n)
  const p=local(0,-.117)
  shape(root,beam,coral,p.x,p.y,p.z,1.5,.136,.167).quaternion.copy(q)
  rails.forEach((s,j)=>spine[j]!.push(local(s,s===0?-.32:0)))
  if(i%2===0)for(const s of sides)strut(root,coral,local(0,-.33),local(s*.59,-.04),.057)
  if(i%8!==0||Math.abs(center.x)<10&&center.z>13)continue
  const {x,y,z}=local(0,-.4)
  // Piers sit outside the promenade and leave the middle of the harbour open.
  const foot=new T.Vector3(x,0,z)
  if(z< -29)foot.z=-37.1
  else if(z>12){foot.z=17.4;foot.x=Math.sign(x)*Math.max(12,Math.abs(x))}
  else foot.x=Math.sign(x)*38.1
  const top=new T.Vector3(x,y,z)
  strut(root,sea,foot,top,.235)
  shape(root,pipe,midnight,foot.x,-.34,foot.z,.5,1.55,.5)
  shape(root,pipe,gold,foot.x,.41,foot.z,.48,.15,.48)
  for(const side of sides)strut(root,sea,top.clone().lerp(foot,.29),local(0,-.36,side*1.65),.104)
 }
 batch(root)
 for(const [i,line] of spine.entries()){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(line,true),n*2,i===2?.143:.085,8,true)
  shape(root,g,i===2?coral:gold,0,0,0)
 }
 const station=group(parent,-33,0,-13)
 station.name='star-run-station'
 shape(station,beam,sea,1.97,1.49,0,2.14,3,14)
 for(let i=0;i<28;i++)shape(station,beam,i%2?0xe29b5b:0xf6bb74,1.97,3,i*.5-6.75,2.13,.13,.48)
 for(let i=0;i<13;i++){
  const h=(i+1)*.235
  shape(station,beam,i%2?0xc15c3e:0xdc7446,2.07,h/2,7.15+(12-i)*.31,1.89,h,.32)
 }
 for(const s of sides){
  for(let j=-1;j<2;j++){
   const z=j*6
   const x=s>0?2.95:-1.72
   shape(station,beam,midnight,x,2.97,z,.195,6.2,.195)
   shape(station,beam,gold,x,5.62,z,.3,.64,.31)
   strut(station,sea,new T.Vector3(x,5.12,z),new T.Vector3(.6,6.3,z),.123)
  }
  for(let j=0;j<22;j++)shape(station,beam,j%2?coral:cream,.6+s*1.33,6.33,.69*(j-10.5),2.87,.196,.696).rotation.z=-s*.27
 }
 box(station,midnight,.6,5.98,7.6,4.86,.94,.23)
 for(let i=-2;i<=2;i++)carve('spark',station,gold,i*.9+.6,5.98,7.77,.25,.31,.085)
 batch(station)
}
function car(parent:T.Group,i:number){
 const base=group(parent),shell=group(base)
 const color=[coral,0x2184ad,0xcc5898,0x268669][i]!
 const axle=new T.CylinderGeometry(.17,.17,.116,12)
 for(const s of sides){
  for(const k of sides)shape(shell,axle,midnight,s*.55,.23,k*.5).rotation.z=Math.PI/2
  const wing=group(shell,s*.726,0,0)
  wing.rotation.y=-Math.PI/2
  cut(wing,color,[[-.8,.31],[-.8,1.12],[-.51,1.23],[.11,.79],[.83,.95],[.84,.45],[.52,.28]],.137,.047)
  cut(wing,gold,[[-.72,.73],[-.34,.71],[.03,.51],[.73,.66],[.73,.74],[0,.61],[-.29,.79],[-.72,.82]],.049,.01,0,0,-s*.082)
  strut(shell,midnight,new T.Vector3(.58*s,.53,.54),new T.Vector3(.58*s,1.04,.45),.042)
 }
 box(shell,color,0,.34,0,1.41,.23,1.53)
 box(shell,midnight,0,.492,-.19,1.32,.195,.83)
 box(shell,midnight,0,.95,-.59,1.38,1.14,.22).rotation.x=-.13
 box(shell,color,0,.64,.73,1.53,.54,.24).rotation.x=.167
 box(shell,cream,0,.872,.733,1.53,.075,.23)
 carve('spark',shell,gold,0,.64,.866,.213,.206,.074)
 strut(shell,gold,new T.Vector3(-.608,1.04,.45),new T.Vector3(.608,1.04,.45),.069)
 batch(shell)
 return {base,seat:group(base,0,.54,-.193)}
}

export function starRun(scene:T.Scene){
 course(scene)
 const train=group(scene)
 train.name='star-run-train'
 const cars=Array.from({length:4},(_,i)=>car(train,i))
 let riders:ReturnType<typeof friend>[]=[]
 const identity=new T.Quaternion()
 function stop(){
  for(const rider of riders){
   rider.root.removeFromParent();rider.root.visible=true
   rider.root.scale.setScalar(1);rider.animate(0,0,false)
  }
  riders=[]
  track(0)
 }
 function start(people:ReturnType<typeof friend>[]){
  stop()
  riders=people
  riders.forEach((p,i)=>{
   cars[i]!.seat.add(p.root)
   p.root.position.set(0,0,0);p.root.rotation.set(0,0,0);p.root.scale.setScalar(.83)
  })
 }
 function track(d:number){
  cars.forEach(({base},i)=>{
   const {center,q}=frame(d-i*2.06)
   base.position.copy(center);base.quaternion.copy(q)
  })
 }
 function tick(seconds:number,slot:number,view:number,camera:T.PerspectiveCamera,eye:T.Vector3,look:T.Vector3){
  const p=run(seconds)
  track(p.distance)
  riders.forEach((rider,i)=>{
   rider.root.visible=slot!==i||view!==0
   rider.ridePose(seconds,identity)
  })
  const d=p.distance-slot*2.06,{local,q}=frame(d)
  const width=Math.max(1,1/camera.aspect)
  camera.up.copy(up)
  if(view===0){
   eye.copy(local(0,1.78,-.34))
   look.copy(frame(d+3.8+Math.min(2,p.speed*.07)).local(0,1.42))
   // Keep some bank but limit the horizon roll for the passenger viewpoint.
   camera.up.lerp(up.clone().applyQuaternion(q),.48).normalize()
   camera.fov=70+Math.min(8,p.speed*.33)+T.MathUtils.clamp((.92-camera.aspect)*8,0,5)
  }else if(view===1){
   eye.copy(frame(p.distance-9*width**.37).local(1.75,4.32))
   look.copy(frame(p.distance-1).local(0,1))
   camera.fov=60
  }else if(view===2){
   const here=frame(p.distance-2.5)
   eye.copy(here.local(-8.7*width**.53,4.55,3))
   look.copy(here.local(0,1.08))
   camera.fov=53
  }else{
   eye.set(24*Math.sin(seconds*.19),45+19*width,46+18*width)
   look.copy(frame(p.distance).center).multiplyScalar(.57)
   camera.fov=52
  }
  return p
 }
 stop()
 return {start,tick,stop}
}
