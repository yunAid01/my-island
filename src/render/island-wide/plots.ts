import * as T from 'three'
import {homeSites} from '../../world/homestead/sites.ts'
import {nearHomeRoad} from '../../world/homestead/roads.ts'
import {fenceAt,yardFences} from '../../world/homestead/yard-fence.ts'
import {depotReserved} from '../../world/island-bus/lines/depot.ts'
import {terrace,terraces} from '../../world/homestead/hamlet.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {railJoiner,turned} from '../island-rail/parts.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {batch,group} from '../pets/toys.ts'

const floor=(x:number,z:number)=>homeHeight(x/span,z/span)*rise
const paint=[0xe35b44,0x269a90,0xf34d90,0x7fb53d]
// A low picket fence in the owner's colour round the sides of the yard, open
// to the road, with flowers along it.
export function homePlot(role:number){
 const root=new T.Group(),h=homeSites[role]!,k=railJoiner(331+role);root.name='home-plot-'+role
 for(const run of yardFences)for(let i=1;i<run.length;i++){
  const [a,b]=run[i-1]!,[c,d]=run[i]!,l=Math.hypot(c-a,d-b),n=Math.round(l/.42),ry=Math.atan2(c-a,d-b)
  for(let j=0;j<=n;j++){
   const [x,z]=fenceAt(h,[a+(c-a)*j/n,b+(d-b)*j/n])
   if(nearHomeRoad(x,z,1.7))continue
   const post=j%5===0||j===n
   if(post)turned(k,paint[role]!,x,0,z,[[.09,0],[.08,.7],[.12,.74],[.12,.8],[.05,.9],[0,.92]],10)
   else k.within(x,0,z,{ry},()=>{k.box(0xfff6e2,0,.36,0,.05,.6,.2,undefined,.02);k.box(0xfff6e2,0,.67,0,.05,.13,.13,{rx:Math.PI/4})})
   if(j<n&&!nearHomeRoad(x,z,2.3))k.within(x,0,z,{ry},()=>{for(const y of [.24,.52])k.box(0xf3e2c0,.045,y,l/n/2,.04,.07,l/n+.02)})
  }
 }
 root.add(k.bake('home-fence'))
 const garden=group(root)
 const put=(x:number,z:number,size:number)=>{
  const at=[h.x+x,h.z+z] as const
  if(nearHomeRoad(at[0],at[1],1.9))return
  const m=atelierMesh('posy');m.position.set(at[0],floor(...at),at[1]);m.rotation.y=x*3+z;m.scale.multiplyScalar(size);garden.add(m)
 }
 for(let i=0;i<13;i++)for(const s of [-1,1])put(s*(11.2+.25*Math.sin(i*2)),2.4+i*.85,.8+.2*Math.sin(i*5))
 // The pets' house stands in the outer corner.
 for(const [x,z] of [[-8.6,-4.6],[8.4,-5.2],[-12.6,-1.4],[12.8,-2]] as const)if(x*h.x<0||Math.abs(x)<12)for(let i=0;i<3;i++)put(x+Math.cos(i*2.1)*1.3,z+Math.sin(i*2.1)*1.1,.9)
 batch(garden)
 return root
}
// Dry stone walls hold the neighbours' lots above the beach.
export function hamletWalls(){
 const root=new T.Group(),k=railJoiner(351),stones=[0xe6dcc8,0xd2c6b2,0xb9ad9c,0xcbbfae];root.name='hamlet-walls'
 for(const [i,[x,z]] of terraces.entries()){
  if(!i)continue
  const {half,back,front,y}=terrace,rim:[number,number][]=[[-half,-back+2],[-half,front],[half,front],[half,-back+2]]
  for(let e=1;e<rim.length;e++){
   const [a,b]=rim[e-1]!,[c,d]=rim[e]!,l=Math.hypot(c-a,d-b),n=Math.round(l/.72),ry=Math.atan2(c-a,d-b)
   for(let j=0;j<n;j++){
    const u=x+a+(c-a)*(j+.5)/n,v=z+b+(d-b)*(j+.5)/n,low=Math.min(floor(u+Math.cos(ry)*1.7,v-Math.sin(ry)*1.7),floor(u-Math.cos(ry)*1.7,v+Math.sin(ry)*1.7))
    if(nearLane(u,v)||depotReserved(u,v,.35)||v>88)continue
    const rows=Math.max(1,Math.min(4,Math.ceil((y-low)/.34)))
    for(let r=0;r<rows;r++)k.within(u,y-.1-r*.34,v,{ry},()=>k.box(stones[(j*3+r*5+i)%4]!,0,0,(r%2-.5)*.24,.5+.05*Math.sin(j*3+r),.33,l/n-.03,undefined,.05))
    k.within(u,y+.1,v,{ry},()=>k.box(0xf0e6d2,0,0,0,.58,.1,l/n-.015,undefined,.04))
   }
  }
 }
 root.add(k.bake('hamlet-stone'))
 return root
}
const nearLane=(x:number,z:number)=>districtLane(x,z,1.5)
import {districtLane} from '../../world/harbor/harbor-district.ts'
