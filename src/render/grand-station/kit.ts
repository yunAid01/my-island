import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'

export const cream=0xf7e8cd,trim=0xe3c793,brick=0xcf6a50,copper=0x2f8f86,gold=0xeab54c,navy=0x33475c,aqua=0x9adfe0,warm=0xffdf9c
const bulb=new T.SphereGeometry(1,8,6),half=new T.CylinderGeometry(1,1,1,28,1,false,Math.PI/2,Math.PI)
type Spot=readonly [x:number,y:number,z:number]
// Any number of the same small lamp in one draw.
export function lamps(g:T.Group,color:number,spots:readonly Spot[],r:number,day=.2,night=1.5,shape:T.BufferGeometry=bulb){
 const m=new T.InstancedMesh(shape,undefined,spots.length),at=new T.Matrix4()
 spots.forEach(([x,y,z],i)=>m.setMatrixAt(i,at.makeScale(r,r,r).setPosition(x,y,z)))
 litGlass(m,color,day,night);g.add(m)
 return m
}
// A tall window with a round head: glass, stone surround and keystone.
export function archWindow(k:Joiner,g:T.Group,x:number,y:number,z:number,w:number,h:number,bars=1,glass=warm,edge=trim){
 const r=w/2,pane=new T.Shape()
 pane.moveTo(-r,0);pane.lineTo(r,0);pane.lineTo(r,h-r);pane.absarc(0,h-r,r,0,Math.PI,false)
 const sheet=new T.Mesh(new T.ShapeGeometry(pane,16));sheet.position.set(x,y,z+.03);litGlass(sheet,glass,.05,.95);g.add(sheet)
 arch(k,edge,x,y+h-r,z+.04,r+.07,.15,Math.max(7,Math.round(w*7)))
 for(const s of [-1,1])k.box(edge,x+s*(r+.07),y+(h-r)/2,z+.04,.15,h-r,.14)
 k.box(edge,x,y-.05,z+.08,w+.4,.11,.24);k.box(gold,x,y+h+.08,z+.1,.16,.26,.14)
 for(let i=1;i<=bars;i++)k.box(edge,x-r+w*i/(bars+1),y+(h-r)/2,z+.05,.045,h-r,.05)
 k.box(edge,x,y+h-r,z+.05,w,.06,.06)
}
// Voussoirs round a half circle.
export function arch(k:Joiner,c:number,x:number,y:number,z:number,r:number,thick:number,n:number,other=c,deep=.16){
 for(let i=0;i<n;i++){
  const a=(i+.5)/n*Math.PI
  k.box(i%2?other:c,x+r*Math.cos(a),y+r*Math.sin(a),z,thick,Math.PI*r/n+.02,deep,{rz:a})
 }
}
export function lathe(k:Joiner,c:number,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],segments=20,shade?:(p:T.Vector3)=>number){
 const s=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),segments);k.put(s,c,x,y,z,undefined,0,shade);s.dispose()
}
// Copper onion with standing seams and a golden finial.
export function onion(k:Joiner,x:number,y:number,z:number,s:number){
 lathe(k,copper,x,y,z,[[0,0],[.95,0],[1.02,.1],[.9,.16],[1.12,.62],[1.05,1.02],[.66,1.5],[.26,1.86],[.1,2.2],[0,2.2]].map(([r,h])=>[r!*s,h!*s] as const),24,p=>Math.floor(Math.atan2(p.z,p.x)/Math.PI*12+24)%2?1.12:.92)
 lathe(k,gold,x,y+2.16*s,z,[[0,0],[.12,0],[.05,.1],[.19,.26],[.05,.44],[.04,.9],[0,.94]].map(([r,h])=>[r!*s,h!*s] as const),12)
}
export const halfDisc=half
