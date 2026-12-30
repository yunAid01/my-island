import * as T from 'three'
import {box,group} from '../../pets/toys.ts'

export type Motion=(amount:number,t:number,dt:number)=>void
export type Build=(model:T.Group,base:T.Group,color:number)=>Motion
export const dark=0x583a31,oak=0xb87745,cream=0xffebc3,honey=0xf9bf4d,pearl=0xfff6e5
export const navy=0x304363,green=0x46876a,blue=0x89d7ed,cherry=0xdf5956,sides=[-1,1]
export const disc=new T.CylinderGeometry(1,1,1,28)
export const loop=new T.TorusGeometry(1,.115,6,24)
export function joint(parent:T.Group,name:string,x=0,y=0,z=0){
 const g=group(parent,x,y,z);g.name=name
 return g
}
export function feet(g:T.Group,x:number,z:number,h:number){
 for(const s of sides)for(const v of sides){
  box(g,dark,x*s,h*.5,z*v,.117,h,.117)
  box(g,honey,x*s,.064,z*v,.126,.057,.126)
 }
}
export function lamp(g:T.Group,color:number,x:number,y:number,z:number,width:number){
 const m=box(g,color,x,y,z,width,.062,.059)
 m.material=m.material.clone()
 m.material.emissive.setHex(color)
 return m.material
}
export function cabinet(g:T.Group,w:number,d:number,h:number,c:number){
 feet(g,w*.41,d*.37,.27)
 box(g,dark,0,.16+h*.5,-d*.46,w,h,.077)
 for(const y of [.198,h+.172])box(g,c,0,y,0,w,.104,d)
 for(const s of sides)box(g,c,(w/2-.059)*s,.166+h*.5,0,.114,h,d*.96)
}
