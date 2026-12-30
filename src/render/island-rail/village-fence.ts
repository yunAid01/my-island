import * as T from 'three'
import {villageFenceBays} from '../../world/island-rail/village-fence.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import {joiner} from '../parts/house-kit.ts'

// Rounded honey-oak caps, pale slatted boards and warm timber rails match
// the cottage trim, with just one baked mesh for the neighbourhood.
export function villageRailFence(){
 const k=joiner(209),ground=terrainMesh(false),seen=new Set<string>()
 const oak=0xb88151,cream=0xf5d6a5,edge=0x9b6743
 for(const {a,b} of villageFenceBays){
  for(const p of [a,b]){
   const id=p.x.toFixed(4)+'/'+p.z.toFixed(4)
   if(seen.has(id))continue
   seen.add(id)
   const y=ground(p.x,p.z)
   k.box(oak,p.x,y+.32,p.z,.22,.78,.22)
   k.box(cream,p.x,y+.72,p.z,.27,.12,.27)
  }
  const dx=b.x-a.x,dz=b.z-a.z,dy=ground(b.x,b.z)-ground(a.x,a.z)
  const length=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),slope=Math.atan2(dy,length)
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(ground(a.x,a.z)+ground(b.x,b.z))/2
  k.within(x,y,z,{ry:yaw},()=>{
   for(const h of [.28,.55])k.box(edge,0,h,0,Math.hypot(length,dy)+.04,.12,.12,{rz:slope})
   const count=Math.max(2,Math.round(length/.34))
   for(let j=1;j<count;j++){
    const t=j/count,xx=(t-.5)*length,px=a.x+dx*t,pz=a.z+dz*t,local=ground(px,pz)-y
    k.box(cream,xx,local+.36,0,.16,.66,.16)
   }
  })
 }
 const root=new T.Group();root.name='village-rail-fence';root.add(k.bake('village-rail-fence-wood'));return root
}
