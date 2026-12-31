import * as T from 'three'
import {box,group,shape} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'
import {quayHouses} from '../homes/quay-houses.ts'
import {westHarborTerrace} from '../plaza/harbor-terrace.ts'

const shell=0xfff6e2,foam=0xe4efec,sea=0x3678b6,brass=0xecac48,coral=0xed634d
const belt=new T.TorusGeometry(.34,.088,7,32)
function lamp(p:T.Group,x:number,z:number){
 const g=group(p,x,0,z)
 box(g,shell,0,.38,0,.42,.85,.42)
 box(g,sea,0,1.12,0,.14,1.54,.14)
 box(g,brass,0,1.78,0,.42,.12,.42)
 box(g,0xffe4a4,0,2.05,0,.34,.47,.34)
 box(g,sea,0,2.31,0,.51,.13,.51)
 carve('cap',g,sea,0,2.39,0,.22,.15,.22)
}
export function promenade(p:T.Group,length:number){
 // Extend the same level paving inland to meet the wet sand.
 for(let j=0;j<8;j++)box(p,j%2?shell:foam,0,-.53,-j-.5,3.62,1,1.005)
 for(const s of [-1,1]){
  box(p,foam,s*4.55,-1.81,12,5.54,3.51,9.4)
  box(p,shell,s*4.55,-.17,12,5.57,.33,9.58)
  for(const z of s<0?[]:[7.2,16.8]){
   box(p,sea,s*4.57,-.38,z,5.57,.22,.22)
   box(p,shell,s*4.57,.18,z,5.57,.38,.3)
   lamp(p,s*6.94,z)
   lamp(p,s*2.17,z)
  }
  // The east side opens onto the aquarium lane, the west onto the lookout and
  // the yard of the buses.
  if(s<0)lamp(p,-2.17,7.2)
  const [mid,run]=s<0?[10.8,7.16]:[13.2,7.06]
  box(p,shell,s*7.18,.18,mid,.28,.38,run)
  for(const z of s<0?[8.6,12]:[9.8,12.6,15.4]){
   box(p,shell,s*7.18,.53,z,.4,1.08,.4)
   box(p,brass,s*7.18,1.09,z,.5,.12,.5)
  }
  box(p,sea,s*7.18,.87,mid,.1,.12,run-.11)
  if(s>0){
   const ring=group(p,s*4.55,.38,16.986)
   shape(ring,belt,coral,0,0,0)
   for(let j=0;j<4;j++){
    const a=j*Math.PI/2
    box(ring,shell,.34*Math.cos(a),.34*Math.sin(a),.02,.18,.14,.17).rotation.z=a
   }
  }
  for(let i=0;i<4;i++){
   const z=length-34.32+8.25*i
   lamp(p,s*1.69,z+1)
  }
  box(p,sea,s*1.43,-.003,length/2,.106,.016,length)
  box(p,brass,s*1.29,-.002,length/2,.044,.016,length)
  for(const z of s<0?[4]:[-2,4]){
   box(p,shell,s*1.98,-.47,z,.48,1.65,.52)
   box(p,sea,s*1.98,1.45,z,.105,2.63,.105)
   box(p,brass,s*1.98,2.8,z,.18,.19,.18)
   for(let j=0;j<6;j++)box(p,j<2?foam:s<0?coral:sea,s*(2.09+j*.16),2.39+.045*Math.sin(j),z,.17,.68-j*.093,.064)
  }
 }
 for(const z of [1,12,19,27.5,35.75,44,52]){
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   const tile=box(p,j%2?brass:sea,.44*Math.cos(a),.012,z+.44*Math.sin(a),j%2?.34:.64,.021,.16)
   tile.rotation.y=-a
  }
 }
 quayHouses(p)
 westHarborTerrace(p)
}
