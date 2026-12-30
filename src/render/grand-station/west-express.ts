import * as T from 'three'
import {cityTrain} from '../city/city-train.ts'
import {joiner} from '../parts/house-kit.ts'
import {paced,type RailPoint} from '../island-rail/track.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {expressFence} from './express-fence.ts'
import {seaRailPortal} from './sea-rail-portal.ts'
import {expressGatePoint,expressGateYaw,expressLine,expressRail,expressWorld} from '../../world/homestead/west-express.ts'

// Local railhead matches the wheel contact plane of the existing train model.
// One baked track/viaduct, the original station structure, and one actual train.
export function westExpress(root:T.Group,site:{x:number,z:number}){
 const r=expressRail,k=joiner(821),path:RailPoint[]=expressLine.map(([u,v])=>[u,0,v])
 const steel=0x496675,stone=0xd8d0c3,dark=0x7a8e91,gold=0xc6a064
 const start=path[0]![0],end=expressGatePoint[0],mid=(start+end)/2,length=end-start
 k.box(stone,mid,.215,r.center,length,.43,2*r.half)
 k.box(dark,mid,.43,r.center,length,.09,2.62)
 for(const s of [-1,1]){
  const z=r.center+s*r.gauge
  k.box(steel,mid,r.head-.105,z,length,.04,.14)
  k.box(steel,mid,r.head-.05,z,length,.1,.055)
  k.box(0xa7b9c0,mid,r.head-.02,z,length,.04,.1)
  k.box(steel,(end+8.5)/2,.49,r.center+s*(r.half-.08),end-8.5,.17,.16)
 }
 for(const {p:[u,,v]} of paced(path,.72))k.box(0x777f7a,u,r.head-.17,v,.24,.12,2.35)
 expressFence(k)
 for(const {p:[u,,v],yaw} of paced(path,6)){
  if(u<=8.5)continue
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
  if(u<=8.5||Math.hypot(u-expressGatePoint[0],v-expressGatePoint[1])<5)continue
  k.within(u,0,v,{ry:yaw},()=>{
   for(const s of [-1,1]){k.box(steel,s*(r.half-.13),wire/2,0,.12,wire,.16);k.box(gold,s*(r.half-.13),.55,0,.23,.15,.28)}
   k.box(steel,0,wire+.06,0,2*r.half,.15,.13)
  })
 }
 k.box(steel,mid,wire,r.center,length,.035,.035)
 // Replace the decorative capsule with the same shaped electric express seen
 // during the city journey, three cars; the cab is past the glass canopy.
 const train=cityTrain(3,-1);train.name='west-express-train';train.position.set(r.lead,r.head,r.center);train.scale.setScalar(r.trainScale);root.add(train)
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
