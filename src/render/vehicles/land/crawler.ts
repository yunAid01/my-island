import {tyre,cream,brass,berry,mint,sage,forest,pi,axle,box,oval,solid,strut,disk,lamp,profile,rolling,type Update} from '../../parts/vehicle-parts.ts'
import * as T from 'three'
import {shape,group} from '../../pets/toys.ts'
import {cut} from '../transport.ts'

const link=new T.BoxGeometry(.403,.064,.143)
const linkPaint=new T.MeshStandardMaterial({color:0x47464d,roughness:.79})
function tracks(root:T.Group,updates:Update[]){
 const r=.321,length=1.936,arc=pi*r,circuit=2*(length+arc),count=36
 const tracks=new T.InstancedMesh(link,linkPaint,count*2)
 tracks.name='treads'
 tracks.castShadow=tracks.receiveShadow=true
 tracks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(tracks)
 const pose=new T.Matrix4()
 for(const side of [-1,1]){
  for(let j=-2;j<=2;j++){
   const hub=rolling(root,'tank',side*.783,.255,j*.484,j===2,updates)
   hub.position.y=.343
  }
  // Equal spacing on a stadium curve keeps both runs inextensible at any speed.
  let travel=0
  updates.push((_,distance,turn)=>{
   travel=(travel+distance*(1-side*.23*turn))%circuit
   for(let j=0;j<count;j++){
    const u=(circuit+travel+j*circuit/count)%circuit
    const sign=u<length+arc?1:-1,v=sign===1?u:u-length-arc
    const angle=Math.max(0,v-length)/r
    const y=.354+sign*r*Math.cos(angle)
    const z=sign*(Math.min(v,length)-length*.5+r*Math.sin(angle))
    pose.makeRotationX(angle).setPosition(side*.783,y,z)
    tracks.setMatrixAt((side===1?0:count)+j,pose)
   }
  })
 }
 updates.push(()=>tracks.instanceMatrix.needsUpdate=true)
}
export function crawler(root:T.Group,seat:number,updates:Update[]){
 tracks(root,updates)
 solid(root,'crawler-hull',p=>{
  profile(p,forest,[[-1.193,.721],[-.991,.26],[1.018,.26],[1.27,.721]],1.37)
  profile(p,sage,[[-1.256,.721],[-1.152,.975],[.894,.975],[1.338,.735]],1.635)
  for(const s of [-1,1]){
  box(p,tyre,.782*s,.354,0,.31,.48,2.052)
   box(p,forest,.817*s,.763,0,.412,.088,2.574)
   for(let j=-3;j<=3;j++){
    box(p,mint,.839*s,.842,j*.312,.12,.124,.284)
    oval(p,cream,.903*s,.85,j*.312,.021)
   }
   lamp(p,.661*s,.859,1.134,.108)
   box(p,berry,.707*s,.849,-1.225,.18,.104,.068)
   strut(p,forest,[.444*s,seat-.04,.451],[.37*s,seat+.325,.472],.048)
   disk(p,tyre,.37*s,seat+.326,.472,.049,.179)
   box(p,brass,s*.513,1.271,.536,.126,.081,.13)
  }
  for(let j=-3;j<=3;j++)box(p,forest,.16*j,1.004,-.93,.098,.043,.227)
  shape(p,axle,forest,0,1.049,0,.731,.163,.736)
  profile(p,sage,[[-.641,1.14],[-.517,1.43],[.431,1.43],[.646,1.21],[.634,1.11]],1.18)
  shape(p,axle,forest,0,1.43,.012,.488,.054,.483)
  shape(p,axle,tyre,0,1.463,.012,.411,.034,.412)
  // Blunt, capped toy cannon with a sunflower painted on its muzzle.
  box(p,forest,0,1.243,.62,.5,.33,.36)
  for(const [a,b,c,r] of [[.65,1.172,sage,.149],[1.15,1.84,forest,.107],[1.8,1.987,brass,.144]] as const)
   strut(p,c,[0,1.227+.078*a,a],[0,1.227+.078*b,b],r)
  for(let j=0;j<5;j++)oval(p,cream,.075*Math.sin(j*1.257),1.385+.075*Math.cos(j*1.257),1.996,.028,.05,.01).rotation.z=-j*1.257
  oval(p,0xc56a31,0,1.385,2.002,.045,.045,.014)
 })
 const flag=group(root,-.604,.936,-.88)
 solid(flag,'crawler-pennant',p=>{
  strut(p,forest,[0,0,0],[0,1.204,0],.026)
  cut(p,brass,[[-.011,.878],[-.382,1.036],[-.011,1.18]],.04)
  oval(p,cream,0,1.217,0,.053)
 })
 updates.push((t,travel,turn)=>{
  flag.rotation.x=-.066+.049*Math.sin(6*t)*Math.min(1,Math.abs(travel)*8)
  flag.rotation.z=.07*turn
 })
}
