import * as T from 'three'
import {homeHeight} from '../../world/homes/home.ts'
import {boardwalkY,nearLongLane} from '../../world/homestead/long-shore.ts'
import {nearHomeRoad,roadDeck} from '../../world/homestead/roads.ts'
import {dice,type Spot} from '../../world/homestead/wild-shore.ts'
import {span} from '../../world/land/scale.ts'
import {group,shape} from '../pets/toys.ts'

const form=new T.SphereGeometry(1,8,6)
// Bare sand between the wash and the grass, clear of anything laid over it. World metres.
export function onSand(x:number,z:number){
 const y=homeHeight(x/span,z/span)
 return y>-.69&&y<-.4&&roadDeck(x,z)===undefined&&!nearHomeRoad(x,z,1.2)&&boardwalkY(x,z)===undefined&&!nearLongLane(x,z,1)
}
export function shellSites(line:readonly Spot[],seed:number){
 const roll=dice(seed),any=(a:number,b:number)=>a+(b-a)*(roll()+1)/2,sites:{x:number,z:number,yaw:number}[]=[]
 let next=any(3,14)
 line.forEach(([x,z],i)=>{
  const [u,v]=line[(i+1)%line.length]!,step=Math.hypot(u-x,v-z)||1,nx=(v-z)/step,nz=-(u-x)/step
  next-=step
  if(next>0)return
  next=any(7,24)
  // The line may run either way round, so look for the sand on both sides.
  for(const s of [-1,1]){
   const d=any(1.6,4.6),a=x+nx*s*d,b=z+nz*s*d,yaw=any(-3,3)
   if(onSand(a,b)){sites.push({x:a,z:b,yaw});break}
  }
 })
 return sites
}
// A starfish is about as long as a shoe, a shell a little smaller. Terrain units.
export function washUp(root:T.Object3D,x:number,z:number,yaw:number,i:number){
 const shell=group(root,x,homeHeight(x,z)+.014,z)
 shell.rotation.y=yaw;shell.scale.setScalar(.4)
 if(i%5===0)for(let j=0;j<5;j++){
  const ray=group(shell);ray.rotation.y=j*1.257
  shape(ray,form,0xf77b51,.11,.016,0,.144,.046,.052)
 }
 else shape(shell,form,i%3?0xffefcb:0xf8bba0,0,0,0,.095,.051,.071)
}
