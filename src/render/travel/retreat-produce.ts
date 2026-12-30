import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {carve} from '../parts/carvings.ts'
import {box,oval,shape} from '../pets/toys.ts'

type Island=Exclude<Region,'home'>
const sides=[-1,1]
const cone=new T.ConeGeometry(1,1,9)
const produceTint:Record<Island,number>={
 lava:0xff3322,sky:0xfffdea,ice:0xfe4561,amazon:0xffad24,
 deep:0xb775ee,desert:0x90d65c,squirrel:0xff9329,moon:0xff92b1
}

export function produce(parent:T.Group,id:Island){
 const color=produceTint[id]
 const clusters=id==='deep'||id==='sky'
 const ribs=id==='squirrel'||id==='desert'
 const n=clusters?6:ribs?8:1
 for(let k=0;k<n;k++){
  const a=k*Math.PI*2/n
  if(ribs)oval(parent,k%2?color:id==='desert'?0x4daf58:0xf77a15,.134*Math.sin(a),0,.134*Math.cos(a),.113,.19,.114)
  else if(clusters)oval(parent,color,k===5?0:.105*Math.cos(a),k===5?-.19:.07*Math.sin(a),.086*Math.sin(2*a),.114,.135,.116)
  else if(id==='lava'||id==='ice'){
   shape(parent,cone,color,0,-.07,0,id==='lava'?.113:.186,.415,.157).rotation.z=Math.PI-.14
   oval(parent,color,-.024,.106,0,id==='lava'?.119:.187,.086,.156)
  }else{
   for(const s of sides)oval(parent,color,s*.061,-.01,0,.145,.21,.154).rotation.z=s*.21
  }
 }
 box(parent,0x68912f,0,.205,0,.052,.152,.045).rotation.z=.22
 carve('leaf',parent,0x68a333,.085,.218,.027,.12,.066,.044)
}
