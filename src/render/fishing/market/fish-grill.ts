import * as T from 'three'
import {group,shape,oval,box} from '../../pets/toys.ts'

const tail=new T.ConeGeometry(1,1,3)
export function grillFishModel(parent:T.Object3D,color=0xcf9d5a,roasted=true){
 const fish=group(parent)
 oval(fish,color,0,0,0,.22,.083,.115)
 oval(fish,0xf7df9c,-.014,-.048,0,.183,.041,.09)
 const fin=shape(fish,tail,color,.23,0,0,.13,.18,.14)
 fin.rotation.z=-Math.PI/2
 shape(fish,tail,color,-.016,.055,.065,.085,.10,.07).rotation.x=Math.PI*.6
 for(const sign of [-1,1]){
  oval(fish,0x3a2b26,-.145,0,.088*sign,.021,.027,.013)
  for(let n=0;n<3;n++)if(roasted){
   const stripe=box(fish,0x815435,-.07+n*.071,.005,.108*sign,.016,.096,.016)
   stripe.rotation.z=-.36
  }
 }
 return fish
}
