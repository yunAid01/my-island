import * as T from 'three'
import {rise} from '../../world/harbor/harbor.ts'
import {spanFor} from '../../world/land/scale.ts'
import {kerbGeometry} from '../stone-path/stone-path.ts'
import {group} from '../pets/toys.ts'
export const {sin,cos,PI}=Math,tau=PI*2
export function metres(parent:T.Object3D,id:'lava'|'desert'|'moon'|'squirrel',x:number,y:number,z:number){
 const g=group(parent,x,y,z),unit=spanFor(id)
 g.scale.set(1/unit,1/rise,1/unit)
 return g
}
// One buffer of each cut stone, kept between visits.
export const once=<G extends T.BufferGeometry>(make:()=>G)=>{let g:G|undefined;return ()=>g??=make()}
const crisp=(g:T.BufferGeometry)=>{const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();return flat}
export const cut=once(kerbGeometry),round=once(()=>new T.CylinderGeometry(1,1,1,24)),tapered=once(()=>new T.CylinderGeometry(.62,1,1,8))
export const globe=once(()=>new T.SphereGeometry(1,14,10)),capstone=once(()=>crisp(new T.ConeGeometry(1,1,4,1)))
export const moonHorn=once(()=>{
 const moon=new T.Shape()
 moon.absarc(0,0,1.7,-1.25,1.25,false);moon.absarc(-.95,0,1.42,.95,-.95,true);moon.closePath()
 return new T.ExtrudeGeometry(moon,{depth:.4,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2,curveSegments:18})
})
export const hash=(i:number,j=0)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)}
