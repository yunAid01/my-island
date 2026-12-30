import * as T from 'three'
import {slope,type Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {arch,lamps} from '../grand-station/kit.ts'

export type Look={wall:number,post:number,trim:number,roof:readonly [number,number],glass:number,floor:number,lamp:number,shape?:'gable'}
// Each market has a supported roof on six posts and an open counter;
// the seafood vault and agricultural gable have distinct silhouettes.
export function marketHall(k:Joiner,g:T.Group,{wall,post,trim,roof,glass,floor,lamp,shape}:Look){
 k.stones(floor,0,0,0,7.1,.24,4,1,.7,0x7d766c)
 k.within(0,0,-1.8,{},()=>{k.box(wall,0,1.6,0,6.9,2.75,.18);for(let i=-5;i<=5;i++)k.box(trim,i*.62,1.6,.1,.05,2.7,.04)})
 for(const s of [-1,1]){
  for(const z of [-1.75,0,1.78]){k.box(post,s*3.34,1.7,z,.22,2.95,.22);k.box(trim,s*3.34,.4,z,.32,.34,.32)}
  k.box(wall,s*3.34,.78,-.9,.12,1.1,1.6);k.box(wall,s*3.34,.78,.9,.12,1.1,1.6)
  for(const z of [-.9,.9]){k.box(trim,s*3.34,1.36,z,.2,.09,1.6);k.box(post,s*3.34,2.85,z,.1,.1,1.6)}
 }
 k.box(post,0,3.12,1.8,7,.24,.24);k.box(post,0,3.12,-1.8,7,.24,.24)
 // The vault: staves of alternating colour bent over the hall.
 if(shape==='gable')k.gable({line:slope(3.72,1.42,6,.3),y:3.2,half:2.25,fill:wall,wall:1.9,trim,colors:[roof[0],0x79ac61,0x4f8d4c],tile:'round',step:.34});else{
 const n=11,rx=3.72,ry=1.42
 for(let i=0;i<n;i++){
  const a=(i+.5)/n*Math.PI,slant=Math.atan2(ry*Math.cos(a),-rx*Math.sin(a)),size=Math.hypot(rx*Math.sin(a),ry*Math.cos(a))*Math.PI/n
  k.box(roof[i%2]!,rx*Math.cos(a),3.2+ry*Math.sin(a),.1,size+.06,.13,4.5,{rz:slant},.02)
 }
 for(const z of [-1.72,1.92]){
  const cut=new T.Shape();cut.moveTo(-3.55,0);for(let i=0;i<=20;i++){const a=Math.PI-i/20*Math.PI;cut.lineTo(3.55*Math.cos(a),1.3*Math.sin(a))}
  const m=new T.Mesh(new T.ShapeGeometry(cut));m.position.set(0,3.2,z);if(z<0)m.rotation.y=Math.PI;litGlass(m,glass,.12,1);g.add(m)
  k.within(0,3.2,z,{},()=>{for(let i=1;i<12;i++){const a=i/12*Math.PI;k.box(trim,1.78*Math.cos(a),.65*Math.sin(a),.02,Math.hypot(3.5*Math.cos(a),1.28*Math.sin(a)),.05,.06,{rz:Math.atan2(1.28*Math.sin(a),3.5*Math.cos(a))})};arch(k,trim,0,0,.02,.62,.1,12)})
 }
 }
 k.valance([roof[0],roof[1]],0,3.06,2.36,7.2,18,.42);k.box(trim,0,3.1,2.36,7.3,.1,.1)
 for(let j=0;j<18;j++)k.box(roof[j%2]!,-3.4+j*.4,3.2,2.1,.4,.05,.62,{rx:.18},.02)
 lamps(g,lamp,[-2.6,-1.3,0,1.3,2.6].map(x=>[x,2.5,1.5] as const),.14,.35,1.7)
 for(const x of [-2.6,-1.3,0,1.3,2.6]){k.pole(0x4a4440,x,2.82,1.5,.012,.5);k.cone(roof[0],x,2.66,1.5,.21,.17)}
}
// A counter with a slanted bed for whatever is sold.
export function bed(k:Joiner,x:number,z:number,w:number,front:number,edge:number,fill:number){
 k.box(front,x,.58,z,w,.72,.9);for(let i=0;i<Math.round(w/.3);i++)k.box(edge,x-w/2+.15+i*.3,.56,z+.46,.04,.66,.03)
 k.within(x,1.06,z,{rx:.24},()=>{k.box(edge,0,0,0,w+.06,.1,1.02);k.box(fill,0,.05,0,w-.06,.06,.9)})
}
