import * as T from 'three'
import {length,rail,run,liftFrom,liftTo,brakeFrom,brakeTo,coasterStation,coasterFoot,coasterTieCount,coasterSupportStep} from '../../world/monsters/star-run.ts'
import {batch,box,group,shape} from '../pets/toys.ts'
import {cut} from '../vehicles/transport.ts'
import {carve} from '../parts/carvings.ts'
import type {friend} from '../people/friends.ts'

const up=new T.Vector3(0,1,0),unit=new T.Vector3(0,0,1)
const gold=0xffbd46,coral=0xe13256,sea=0x157b87,midnight=0x273962,cream=0xfff4d1
// Weathered timber for a wooden coaster: pale lumber, darker ledgers and ties,
// steel running rails. starRunPost is the colour the sight camera avoids.
export const starRunPost=0xb8946a
const timber=0xcfb088,ledger=0x8f6c49,steel=0xaeb7bb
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
// What a real lift-hill coaster needs to read true: a chain with dogs up the
// lift, anti-rollback ratchet teeth, a stepped maintenance catwalk with a
// handrail beside it, and brake fins before the station.
function liftAndBrakes(root:T.Group){
 const chain=0x3d3a38,ratchet=0x7d8589,brake=0xc9783c,walk=0x9a7650
 for(let d=liftFrom;d<liftTo;d+=.34){
  const {local,q}=frame(d)
  const p=local(0,-.05)
  shape(root,beam,chain,p.x,p.y,p.z,.16,.07,.3).quaternion.copy(q)
  const t=local(0,.04)
  if(Math.round(d/.34)%3===0)shape(root,beam,ratchet,t.x,t.y,t.z,.07,.1,.06).quaternion.copy(q)
 }
 for(let d=liftFrom;d<liftTo;d+=.6){
  const {local,q}=frame(d)
  const plank=local(1.28,-.16)
  shape(root,beam,walk,plank.x,plank.y,plank.z,.62,.06,.56).quaternion.copy(q)
  if(Math.round(d/.6)%2===0){
   strut(root,ledger,local(1.56,-.16),local(1.56,.82),.026)
   strut(root,ledger,local(.98,-.36),local(1.56,-.17),.03)
  }
 }
 const rail=[] as T.Vector3[]
 for(let d=liftFrom;d<=liftTo;d+=1.2)rail.push(frame(d).local(1.56,.82))
 shape(root,new T.TubeGeometry(new T.CatmullRomCurve3(rail),rail.length*3,.03,6),ledger,0,0,0)
 for(let d=brakeFrom;d<brakeTo;d+=.9){
  const {local,q}=frame(d)
  for(const s of sides){const f=local(s*.2,.03);shape(root,beam,brake,f.x,f.y,f.z,.035,.16,.7).quaternion.copy(q)}
 }
}
type Bent={foot:T.Vector3,height:number,line:string}
// Square lattice towers under every pier and braced timber walls between
// neighbours on the same footing line: posts, ledgers every 1.5 m and X braces.
// Each tower stands on the pier's own concrete footing.
function trestle(root:T.Group,bents:Bent[]){
 const w=.72,step=2.6
 const post=(a:T.Vector3,b:T.Vector3,c=timber,r=.075)=>strut(root,c,a,b,r)
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 for(const {foot,height} of bents){
  const corners=[[-w,-w],[w,-w],[w,w],[-w,w]] as const
  for(const [cx,cz] of corners)post(v(foot.x+cx,foot.y,foot.z+cz),v(foot.x+cx,height,foot.z+cz),timber,.085)
  for(let y=step;y<height;y+=step){
   for(let k=0;k<4;k++){
    const [ax,az]=corners[k]!,[bx,bz]=corners[(k+1)%4]!
    post(v(foot.x+ax,y,foot.z+az),v(foot.x+bx,y,foot.z+bz),ledger,.055)
    post(v(foot.x+ax,y-step,foot.z+az),v(foot.x+bx,y,foot.z+bz),timber,.04)
    post(v(foot.x+bx,y-step,foot.z+bz),v(foot.x+ax,y,foot.z+az),timber,.04)
   }
  }
 }
 // Braced walls along each footing line make the long timber lattice.
 for(let i=0;i<bents.length;i++){
  const a=bents[i]!,b=bents[(i+1)%bents.length]!
  if(a.line!==b.line||a.foot.distanceTo(b.foot)>15)continue
  // Walls begin above head height so walkways under the coaster stay open.
  const top=Math.min(a.height,b.height),clear=3
  for(let y=clear+step;y<=top;y+=step){
   post(v(a.foot.x,y,a.foot.z),v(b.foot.x,y,b.foot.z),ledger,.055)
   post(v(a.foot.x,y-step,a.foot.z),v(b.foot.x,y,b.foot.z),timber,.045)
   post(v(b.foot.x,y-step,b.foot.z),v(a.foot.x,y,a.foot.z),timber,.045)
  }
  if(top>clear+step)post(v(a.foot.x,clear,a.foot.z),v(b.foot.x,clear,b.foot.z),ledger,.07)
 }
}
function course(parent:T.Scene){
 const root=group(parent)
 root.name='star-run-track'
 const rails=[-.56,.56,0],spine=rails.map(()=>[] as T.Vector3[])
 const n=coasterTieCount,bents:Bent[]=[]
 for(let i=0;i<n;i++){
  const {center,local,q}=frame(i*length/n)
  const p=local(0,-.117)
  shape(root,beam,ledger,p.x,p.y,p.z,1.5,.136,.167).quaternion.copy(q)
  rails.forEach((s,j)=>spine[j]!.push(local(s,s===0?-.32:0)))
  if(i%2===0)for(const s of sides)strut(root,timber,local(0,-.33),local(s*.59,-.04),.057)
  // Walkway handrail posts along the outside of the track, as on a timber coaster.
  if(i%3===0)for(const s of sides){const a=local(s*.86,-.1),b=local(s*.86,.62);strut(root,ledger,a,b,.03)}
  if(i%coasterSupportStep!==0)continue
  const f=coasterFoot(i*length/n);if(!f)continue
  const {x,y,z}=local(0,-.4),foot=new T.Vector3(f.x,f.y,f.z),top=new T.Vector3(x,y,z)
  strut(root,starRunPost,foot,top,.2)
  shape(root,beam,0xd8d0c0,foot.x,foot.y-.12,foot.z,1.9,.5,1.9)
  for(const side of sides)strut(root,timber,top.clone().lerp(foot,.29),local(0,-.36,side*1.65),.09)
  bents.push({foot,height:Math.max(1.2,top.y-.3),line:f.line})
 }
 trestle(root,bents)
 liftAndBrakes(root)
 batch(root)
 for(const [i,line] of spine.entries()){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(line,true),n*2,i===2?.143:.085,8,true)
  shape(root,g,i===2?ledger:steel,0,0,0)
 }
 const station=group(parent,coasterStation.x,0,coasterStation.z)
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
   // Keep the full coastal route in frame. In portrait, turn the overview
   // ninety degrees so the long east-west island fits the phone naturally.
   const portrait=camera.aspect<1,extent=portrait?Math.max(225,112/camera.aspect):Math.max(112,218/camera.aspect)
   camera.far=420
   camera.up.set(portrait?1:0,0,portrait?0:-1)
   eye.set(30,extent/(2*Math.tan(26*Math.PI/180)),-25)
   look.set(30,0,-25)
   camera.fov=52
  }
  return p
 }
 stop()
 return {start,tick,stop}
}
