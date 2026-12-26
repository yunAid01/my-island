import * as T from 'three'
import {cityTrain} from '../city-train.ts'
import {joiner} from '../house-kit.ts'
import {paced,type RailPoint} from '../island-rail/track.ts'
import {homeHeight} from '../../world/home.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {span,rise} from '../../world/harbor.ts'
import {seaRailPortal} from './sea-rail-portal.ts'
import {expressGatePoint,expressGateYaw,expressLine,expressRail,expressWorld} from '../../world/homestead/west-express.ts'

// Local railhead matches the wheel contact plane of the existing train model.
// One baked track/viaduct, the original station structure, and one actual train.
export function westExpress(root:T.Group,site:{x:number,z:number}){
 const r=expressRail,k=joiner(821),path:RailPoint[]=expressLine.map(([u,v])=>[u,0,v])
 const steel=0x496675,stone=0xd8d0c3,dark=0x7a8e91,gold=0xc6a064
 // Merge collinear runs into long beams; keep the canopy boundary so the
 // outdoor guard has a clean start. Sleepers and supports still use pace.
 const beamPath=path.filter((p,i)=>{
  if(i===0||i===path.length-1||p[0]===-8.5)return true
  const a=path[i-1]!,b=path[i+1]!
  return Math.abs((p[0]-a[0])*(b[2]-p[2])-(p[2]-a[2])*(b[0]-p[0]))>1e-6
 })
 function segment(a:RailPoint,b:RailPoint,y:number,w:number,h:number,color:number,offset=0){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx)
  k.box(color,(a[0]+b[0])/2+dz/l*offset,y,(a[2]+b[2])/2-dx/l*offset,l+.025,h,w,{ry})
 }
 for(const [i,b] of beamPath.slice(1).entries()){
  const a=beamPath[i]!,outside=Math.min(a[0],b[0])< -8.5
  // A continuous concrete deck beneath the sleepers and track, supported
  // down to solid ground. Near the shed keep the existing plinth.
  segment(a,b,.215,2*r.half,.43,stone)
  segment(a,b,.43,2.62,.09,dark)
  if(outside){
   for(const s of [-1,1]){
    segment(a,b,.49,.16,.17,steel,s*(r.half-.08))
    segment(a,b,1.1,.07,.08,steel,s*(r.half-.08))
   }
  }
  for(const s of [-1,1]){
   segment(a,b,r.head-.105,.14,.04,steel,s*r.gauge)
   segment(a,b,r.head-.05,.055,.1,steel,s*r.gauge)
   segment(a,b,r.head-.02,.1,.04,0xa7b9c0,s*r.gauge)
  }
 }
 for(const {p:[u,,v],yaw} of paced(path,.72)){
  k.box(0x777f7a,u,r.head-.17,v,2.35,.12,.24,{ry:yaw})
  if(u>=-8.5)continue
  for(const s of [-1,1])k.box(steel,u+Math.cos(yaw)*s*(r.half-.08),.78,v-Math.sin(yaw)*s*(r.half-.08),.06,.72,.06,{ry:yaw})
 }
 for(const {p:[u,,v],yaw} of paced(path,6)){
  if(u>=-8.5)continue
  const p=expressWorld(site,[u,v]),floor=homeHeight(p.x/span,p.z/span)*rise-highlandLevel
  // Pile foot is embedded 30cm beneath measured terrain including sea bed.
  // The cap meets the deck underside at y=0.
  if(floor<-.15){
   const bottom=floor-.3,h=-bottom
   k.box(stone,u,bottom+h/2,v,1.55,h,1.55,{ry:yaw})
   k.box(dark,u,-.14,v,2.3,.28,2.3,{ry:yaw})
   k.box(stone,u,bottom+.18,v,1.95,.36,1.95,{ry:yaw})
  }
 }
 // Perpendicular steel portal at intervals: open-sided, spans the whole
 // viaduct, and carries the contact wire above the pantograph.
 const wire=r.head+3.12*r.trainScale
 for(const {p:[u,,v],yaw} of paced(path,8.4)){
  if(u>=-8.5||Math.hypot(u-expressGatePoint[0],v-expressGatePoint[1])<5)continue
  k.within(u,0,v,{ry:yaw},()=>{
   for(const s of [-1,1]){k.box(steel,s*(r.half-.13),wire/2,0,.12,wire,.16);k.box(gold,s*(r.half-.13),.55,0,.23,.15,.28)}
   k.box(steel,0,wire+.11,0,2*r.half,.15,.13)
  })
 }
 for(const [i,b] of beamPath.slice(1).entries())segment(beamPath[i]!,b,wire,.035,.035,steel)
 // Replace the decorative capsule with the same shaped electric express seen
 // during the city journey, three cars; the cab is past the glass canopy.
 const train=cityTrain(3,-1);train.name='west-express-train';train.position.set(r.lead,r.head,r.center);train.rotation.y=Math.PI;train.scale.setScalar(r.trainScale);root.add(train)
 root.add(k.bake('west-express-viaduct'))
 const tickPortal=seaRailPortal(root,site)
 // Subtle inlaid blue approach lights on the last straight, inside the
 // guard but outside the wheel and pantograph clearance. One baked mesh.
 const lights=joiner(829),[u,v]=expressGatePoint
 for(let i=1;i<=10;i++)for(const s of [-1,1]){
  const d=i*1.35,offset=s*1.27
  lights.box(0x9bf4ff,u-Math.sin(expressGateYaw)*d+Math.cos(expressGateYaw)*offset,.515,v-Math.cos(expressGateYaw)*d-Math.sin(expressGateYaw)*offset,.22,.035,.09,{ry:expressGateYaw})
 }
 const inset=lights.bake('west-portal-approach-lights');inset.material=new T.MeshStandardMaterial({vertexColors:true,color:0x9bf4ff,emissive:0x5fbac6,emissiveIntensity:1.1,roughness:.6});root.add(inset)
 return tickPortal
}
