import * as T from 'three'
import {spot,type Ground} from './boards.ts'

// Everything drawn on the board that is not a piece: where I may go, what was
// just played, and a king in danger.
const disc=new T.CircleGeometry(1,28).rotateX(-Math.PI/2),ring=new T.RingGeometry(.8,1,36).rotateX(-Math.PI/2),tile=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const flat=(color:number,opacity:number)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
export type Marks={go:readonly number[],take:readonly number[],last:readonly number[],hold:number,danger:number,cursor:number}
export function boardMarks(parent:T.Group,g:Ground,round:boolean){
 const root=new T.Group();parent.add(root)
 const mats={go:flat(0x59c23f,.85),take:flat(0xf0503c,.9),last:round?flat(0xfffdf0,.8):flat(0xffe14d,.62),hold:flat(0x8dee6a,.75),danger:flat(0xff4a36,.6),cursor:flat(0x1d6fd8,.95)}
 let shown=''
 return {
  show(m:Marks){
   const next=JSON.stringify(m);if(next===shown)return;shown=next
   root.clear()
   const put=(i:number,geo:T.BufferGeometry,mat:T.Material,sx:number,sz:number,y:number)=>{const p=spot(g,i),o=new T.Mesh(geo,mat);o.position.set(p.x,g.top+y,p.z);o.scale.set(sx,1,sz);o.renderOrder=y*1000;root.add(o)}
   const pad=(i:number,mat:T.Material,y:number)=>round?put(i,disc,mat,g.x*.49,g.x*.49,y):put(i,tile,mat,g.x*.98,g.z*.98,y)
   for(const i of m.last)pad(i,mats.last,.002)
   if(m.danger>=0)pad(m.danger,mats.danger,.003)
   if(m.hold>=0)pad(m.hold,mats.hold,.004)
   for(const i of m.go)put(i,disc,mats.go,g.x*.17,g.x*.17,.005)
   for(const i of m.take)put(i,ring,mats.take,g.x*.53,g.x*.53,.006)
   if(m.cursor>=0)put(m.cursor,ring,mats.cursor,g.x*.5,g.x*.5,.007)
  },
  beat(t:number,calm:boolean){const k=calm?1:.8+.2*Math.sin(t*4);mats.go.opacity=.85*k;mats.take.opacity=.92*k;mats.danger.opacity=.6*k},
  free(){for(const m of Object.values(mats))m.dispose();parent.remove(root)}
 }
}
