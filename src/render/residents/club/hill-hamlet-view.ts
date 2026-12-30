import type * as T from 'three'
import {cottage} from '../../plaza/village.ts'
import {group} from '../../pets/toys.ts'
import {joiner} from '../../parts/house-kit.ts'
import {span,rise} from '../../../world/harbor/harbor.ts'
import {districtLane} from '../../../world/harbor/harbor-district.ts'
import {highlandLevel} from '../../../world/homestead/highland.ts'
import {hamletLanes,hillFarm,hillHamletMode,hillHamletHomes} from '../../../world/residents/club/hill-hamlet.ts'
import {wallSign} from '../../shops/shop-room.ts'
export function hillTaeyoungHouse(home:T.Object3D){
 const h=hillHamletHomes[0],lot=group(home,h.x/span,highlandLevel/rise,h.z/span)
 lot.name='club-home-taeyoung';lot.scale.set(.38,.66,.38)
 const cabin=cottage(lot,0,0,0xc79c55,undefined,5)
 cabin.rotation.y=0
 wallSign(cabin,'태영이네',1.05,.27,0,2.14,1.58,['#fff4db','#8a5c2c','#5b3921'])
 return lot
}
export function hillHamletGround(home:T.Object3D){
 if(!hillHamletMode())return
 const root=group(home);root.name='hill-hamlet-lanes';root.scale.set(1/span,1/rise,1/span)
 const k=joiner(773),stones=[0xe2d8c6,0xd2c7b6,0xf0e6d5],y=highlandLevel
 for(const lane of hamletLanes)lane.slice(1).forEach(([x,z],i)=>{
  const [a,b]=lane[i]!,distance=Math.hypot(x-a,z-b),n=Math.ceil(distance/.65),ry=Math.atan2(x-a,z-b)
  for(let j=0;j<n;j++)for(const s of [-1,0,1]){
   const u=(j+.5)/n,off=s*.57
   const px=a+(x-a)*u+off*Math.cos(ry),pz=b+(z-b)*u-off*Math.sin(ry)
   if(!districtLane(px,pz,1.1))k.box(stones[(j+s+4)%3]!,px,y+.02,pz,.52,.05,.60,{ry:ry+.025*Math.sin(j)},.04)
  }
 })
 // An empty, decorative 2×2 garden preview; no real growing/harvest or ownership.
 const {x,z,half}=hillFarm
 k.box(0xba976f,x,y+.035,z,half*2,.07,half*2)
 for(const a of [-1,1])for(const b of [-1,1]){
  k.box(0x805438,x+a*1.25,y+.095,z+b*1.25,2.14,.12,2.14,undefined,.12)
  for(let i=-2;i<=2;i++)k.box(0x936548,x+a*1.25+i*.34,y+.175,z+b*1.25,.21,.06,1.9,undefined,.05)
 }
 for(const s of [-1,1]){
  k.box(0xc5986c,x+s*half,y+.14,z,.13,.24,half*2+.12)
  k.box(0xc5986c,x,y+.14,z+s*half,half*2+.12,.24,.13)
 }
 root.add(k.bake('hill-hamlet-stone'))
}
