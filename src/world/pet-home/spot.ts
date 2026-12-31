import {capeTrees,nearCapeTree} from '../homestead/cape-trees.ts'
import {nearYardFence} from '../homestead/yard-fence.ts'
import {homeAngle} from '../homestead/sites.ts'
import {hillLot,nearWay,plotHome} from '../build/plots.ts'
import {hookAt,petHouse} from './data.ts'

export type Spot={x:number,z:number,angle:number}
type Taken=(x:number,z:number)=>boolean
// Wall to wall with the home, on the side away from the bridge, where the garage is; then on the
// other; further off only when something stands there. Metres outwards from the middle of the home and towards the front.
const places=[[8.2,-2.4],[8.5,-2.4],[-7.7,-1.6],[-8.2,-2],[-8,-3.4],[13,-2],[16.6,-2],[21.4,1],[21.4,6],[10,-2],[21.4,-4],[21.6,11],[17,-2.8],[18,16],[-9,-5],[15,4],[18,2],[13,16]] as const
const hillPlaces=[[-7.7,.6],[-7.9,-1],[7.6,1.4],[7.6,-3],[-7.6,-3],[9.6,-6.6],[3,-9],[-4,-9.4],[11.6,-1],[0,-13],[8,-13]] as const
export function onFloor(s:Spot,u:number,v:number){const c=Math.cos(s.angle),n=Math.sin(s.angle);return {x:s.x+u*c+v*n,z:s.z-u*n+v*c}}
export function toHouse(s:Spot,x:number,z:number){const c=Math.cos(s.angle),n=Math.sin(s.angle),a=x-s.x,b=z-s.z;return {u:a*c-b*n,v:a*n+b*c}}
const right=hookAt(0).x+.3,left=petHouse.half+1.5,front=petHouse.deep+2.2,back=petHouse.deep+.5
/** Every place of a home, best first, whatever stands on it. */
export function petSpots(role:number):Spot[]{
 const h=plotHome(role)
 if(!h)return []
 const hill=role===hillLot,side=hill?1:Math.sign(h.x),angle=hill?0:homeAngle(h.x)
 return (hill?hillPlaces:places).map(([u,v])=>({x:h.x+side*u,z:h.z+v,angle}))
}
/** Whether a tree crown stands between a place and the camera, which looks from the front and a little from the right. */
export const hidden=(p:{x:number,z:number},wide:number,deep:number,which=(_:typeof capeTrees[number])=>true)=>
 capeTrees.some(t=>t.z>p.z-1.5&&t.z<p.z+deep&&Math.abs(t.x-p.x-(t.z-p.z)*.5)<wide&&which(t))
/** The first place where the house, its rail, its sign and its doorstep all fit on level, empty lawn, rather not behind a willow. */
export function petSpot(role:number,ground:(x:number,z:number)=>number|null,taken:Taken):Spot|undefined{
 const fits=petSpots(role).filter(s=>{
  const y=ground(s.x,s.z)
  if(y===null)return false
  for(let i=0;i<=8;i++)for(let j=0;j<=7;j++){
   const p=onFloor(s,-left+(left+right)*i/8,-back+(back+front)*j/7),h=ground(p.x,p.z)
   if(h===null||Math.abs(h-y)>.16||taken(p.x,p.z)||nearWay(role,p.x,p.z,1.3)||nearCapeTree(p.x,p.z,.2)||nearYardFence(p.x,p.z,.4))return false
  }
  return true
 })
 return fits.find(s=>!hidden(s,5,16,t=>t.kind==='willow'))??fits[0]
}
/** Walls, rail and sign, a body's width away. `grow` narrows it for a pet. */
export function petHouseSolid(s:Spot,x:number,z:number,grow=.34){
 if(Math.abs(x-s.x)>5||Math.abs(z-s.z)>5)return false
 const {u,v}=toHouse(s,x,z),{half,deep}=petHouse
 return Math.abs(u)<half+.1+grow&&Math.abs(v)<deep+.1+grow||Math.abs(u-hookAt(0).x)<.12+grow&&Math.abs(v)<1.2+grow||Math.hypot(u+half+1.02,v-deep-.45)<.12+grow
}
/** The player's way to the door, where the space key works. */
export const nearPetHouse=(s:Spot,x:number,z:number)=>{const {u,v}=toHouse(s,x,z);return Math.abs(u)<2.9&&v>0&&v<petHouse.deep+2.3}
