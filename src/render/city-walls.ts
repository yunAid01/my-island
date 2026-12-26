import * as T from 'three'
import {made} from './city-finish.ts'
import type {Kit} from './city-kit.ts'

// The wall, trim and door pieces every city building shares.
export const bay=1.9,floor=3.1,cells=4
export type Style='grid'|'glass'|'ribbon'|'shutter'
export const ink=0x2f4a5c,trim=0xeef3f1,stone=0xb7bfc2,dark=0x385768,steel=0x93a6b1,glassTint=0x8fd0e6

// Four wall planes of a section, uv in bays so windows line up with floors.
export type Walls=Map<Style,T.BufferGeometry[]>
const col=new T.Color()
export function walls(out:Walls,style:Style,color:number,x:number,y:number,z:number,w:number,h:number,d:number,skip=-1){
 const list=out.get(style)??[];out.set(style,list)
 const faces:[number,number,number,number][]=[[0,d/2,w,0],[Math.PI,-d/2,w,0],[Math.PI/2,w/2,d,1],[-Math.PI/2,-w/2,d,1]]
 col.setHex(color)
 for(const [i,[ry,off,span,side]] of faces.entries()){
  if(i===skip)continue
  const p=new T.PlaneGeometry(span,h),uv=p.getAttribute('uv')
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*span/(bay*cells),uv.getY(k)*h/(floor*cells))
  p.rotateY(ry)
  p.translate(x+(side?off:0),y+h/2,z+(side?0:off))
  const rgb=new Float32Array(p.getAttribute('position').count*3)
  for(let k=0;k<rgb.length;k+=3){rgb[k]=col.r;rgb[k+1]=col.g;rgb[k+2]=col.b}
  p.setAttribute('color',new T.BufferAttribute(rgb,3))
  list.push(p)
 }
}
export const soften=(c:number,k:number)=>new T.Color(0xffffff).lerp(new T.Color(c),k).getHex()

export function cornice(k:Kit,x:number,y:number,z:number,w:number,d:number,c=trim,t=.22,o=.18){
 k.as(made.roof).box(c,x,y,z,w+o*2,t,d+o*2)
}
export function door(k:Kit,x:number,z:number,f:number,w=1.5,h=2.3){
 k.box(dark,x,h/2+.1,z+f*.03,w+.24,h+.14,.1)
 k.box(0x6aa6c0,x-w/4,h/2+.1,z+f*.07,w/2-.08,h-.12,.04)
 k.box(0x6aa6c0,x+w/4,h/2+.1,z+f*.07,w/2-.08,h-.12,.04)
 k.box(0xd6b46a,x,h/2+.1,z+f*.1,.05,.36,.06)
 k.box(stone,x,.06,z+f*.6,w+1.2,.12,1.1)
}
