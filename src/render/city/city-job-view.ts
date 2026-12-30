import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {kit} from './city-kit.ts'
import {gravity} from '../../world/city/city-physics.ts'
import {coinSpots,sprayReach} from '../../world/city/city-jobs.ts'
import type {CityPlay} from '../../world/city/city-play.ts'

// Everything a job adds to the street: the light pillar on the target, the
// arrow over the player, star coins, toy smoke, water, a runaway robot and the
// friend waiting for the ambulance. All of it is hidden while nobody is working.
const {sin,cos,PI,hypot,atan2}=Math
// A 22 cm hop takes as long as gravity says.
const hopTime=2*Math.sqrt(2*.22/gravity),hop=(t:number)=>{const u=t/hopTime%1;return .88*u*(1-u)}
const puffs=8,drops=26
export function cityJobView(scene:T.Scene,play:CityPlay){
 const root=new T.Group();root.name='city-job-view';scene.add(root)
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.5}),soft=new RoundedBoxGeometry(1,1,1,2,.2)
 const light=new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 const pillar=new T.Mesh(new T.CylinderGeometry(1.5,1.7,7,20,1,true).translate(0,3.5,0),light),ring=new T.Mesh(new T.RingGeometry(1.6,2.1,28).rotateX(-PI/2),light)
 const pointer=new T.Mesh(new T.ConeGeometry(.42,1,4).rotateX(PI),new T.MeshBasicMaterial({color:0xff8a4c,toneMapped:false}))
 const shape=new T.Shape();shape.moveTo(0,.62);for(const [x,y] of [[.5,-.42],[0,-.16],[-.5,-.42]] as const)shape.lineTo(x,y)
 // Drawn over the rooftops, so it never disappears in a lane.
 const arrow=new T.Mesh(new T.ShapeGeometry(shape).rotateX(PI/2),new T.MeshBasicMaterial({color:0xff7a45,toneMapped:false,depthTest:false,transparent:true,side:T.DoubleSide}));arrow.renderOrder=20
 const star=new T.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2,r=i%2?.27:.55;star[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
 const coin=new T.ExtrudeGeometry(star,{depth:.14,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:1})
 const coins=new T.InstancedMesh(coin,new T.MeshStandardMaterial({color:0xffc93f,emissive:0xb87812,emissiveIntensity:.6,roughness:.3}),coinSpots.length)
 const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xb9b4c4,roughness:1}),puffs*3)
 const water=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0x9fe2f7,transparent:true,opacity:.85}),drops)
 const r=kit()
 // The runaway: a tin box on springy feet with a key in its back.
 r.geo(soft,0xf4a13d,0,.95,0,.95,.95,.8);r.geo(soft,0x26323c,0,1.05,.4,.7,.44,.06);r.geo(soft,0x5fb9a2,0,.42,0,.7,.3,.6)
 for(const s of [-1,1]){r.ball(0x7ff0ff,s*.17,1.08,.44,.08,.1,.04);r.geo(soft,0x3b4a56,s*.25,.14,.06,.3,.2,.46);r.ball(0xe8585a,s*.58,.9,0,.14);r.cyl(0x93a6b1,s*.2,1.6,0,.03,.34,6);r.ball(0xffd15c,s*.2,1.8,0,.09)}
 r.geo(soft,0xffd15c,0,.95,-.52,.5,.2,.1)
 const robot=r.mesh('city-runaway',solid),f=kit()
 // Someone with a tummy ache: a round bear holding its middle, scarf and all.
 f.ball(0xc99667,0,.55,0,.42,.5,.38,14);f.ball(0xffe9cb,0,.52,.2,.28,.33,.24,12);f.ball(0xc99667,0,1.22,0,.38,.35,.35,14);f.ball(0xffe9cb,0,1.13,.27,.18,.13,.13,10);f.ball(0x3a2a26,0,1.18,.39,.05,.04,.03,8)
 for(const s of [-1,1]){f.ball(0xc99667,s*.27,1.5,0,.14);f.ball(0x3a2a26,s*.15,1.3,.31,.04,.05,.03,8);f.ball(0xf0a08c,s*.24,1.14,.28,.07,.045,.04,8);f.ball(0xb98558,s*.3,.62,.27,.13,.12,.2,10);f.ball(0xb98558,s*.2,.13,.12,.16,.13,.22,10)}
 f.cyl(0x6fb7a8,0,.93,0,.34,.14,14)
 const patient=f.mesh('city-patient',solid)
 for(const m of [coins,smoke,water])m.frustumCulled=false
 root.add(pillar,ring,pointer,arrow,coins,smoke,water,robot,patient)
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3()
 const put=(mesh:T.InstancedMesh,i:number,x:number,y:number,z:number,k:number,ry=0)=>mesh.setMatrixAt(i,m.compose(v.set(x,y,z),q.setFromEuler(e.set(0,ry,0)),s.setScalar(k)))
 return {root,tick(t:number,at:{x:number,y:number,z:number}){
  const {jobs}=play,{job}=jobs,target=job&&jobs.target(at);root.visible=!!target
  if(!target)return
  const floats=target.kind==='robot'?2.6:target.kind==='smoke'?4.4:target.kind==='coin'?(target.y??1)+1.5:3.2,d=hypot(target.x-at.x,target.z-at.z)
  pillar.position.set(target.x,.1,target.z);ring.position.set(target.x,.17,target.z);ring.scale.setScalar(1+.1*sin(t*5));light.opacity=.3+.08*sin(t*4)
  pointer.position.set(target.x,floats+.25*sin(t*4),target.z);pointer.rotation.y=t*2
  arrow.visible=d>7;arrow.position.set(at.x,at.y+2.7,at.z);arrow.rotation.y=atan2(target.x-at.x,target.z-at.z);arrow.scale.setScalar(1.25+.1*sin(t*6))
  coins.visible=job==='coins'
  if(coins.visible){let n=0;for(const c of jobs.targets)if(!c.done)put(coins,n++,c.x,(c.y??0)+1+.12*sin(t*3+c.x),c.z,1,t*2.4+c.x);coins.count=n;coins.instanceMatrix.needsUpdate=true}
  smoke.visible=job==='fire'
  if(smoke.visible){
   let n=0;for(const p of jobs.targets)if(!p.done)for(let i=0;i<puffs;i++){const u=(t*.32+i/puffs)%1,a=i*2.4+p.x;put(smoke,n++,p.x+sin(a)*(.35+u*.8),.4+u*3.6,p.z+cos(a)*(.35+u*.5),(.3+.55*sin(u*PI))*(.35+.65*(p.heat??1)),a)}
   smoke.count=n;smoke.instanceMatrix.needsUpdate=true
  }
  const car=play.car();water.visible=job==='fire'&&jobs.spraying>0&&!!car
  if(water.visible&&car){
   // From the ladder tip in an arc onto the smoke, or simply ahead.
   const fx=sin(car.yaw),fz=cos(car.yaw),ox=car.x+fx*2.5,oz=car.z+fz*2.5,hit=d<sprayReach,tx=hit?target.x:ox+fx*7,tz=hit?target.z:oz+fz*7
   // The pump gives twelve metres a second; the arc is what gravity makes of it.
   const time=Math.max(.35,Math.hypot(tx-ox,tz-oz)/12),lift=(1-2.7)/time+gravity/2*time
   for(let i=0;i<drops;i++){const u=(t/time+i/drops)%1,s=u*time,w=.06+u*.16;put(water,i,ox+(tx-ox)*u+sin(i*7)*w,2.7+lift*s-gravity/2*s*s,oz+(tz-oz)*u+cos(i*5)*w,.1+.1*u)}
   water.instanceMatrix.needsUpdate=true
  }
  robot.visible=job==='tag'
  if(robot.visible){const b=jobs.robot;robot.position.set(b.x,.12+hop(t),b.z);robot.rotation.set(0,b.dizzy>0?t*9:b.yaw,.1*sin(t*9))}
  patient.visible=target.kind==='patient';patient.position.set(target.x,.12,target.z);patient.rotation.set(0,atan2(at.x-target.x,at.z-target.z),.06*sin(t*3))
 }}
}
