import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'

// The iron, timber and brass that every piece of the island railway shares.
export const iron=0x3d4247,steel=0xaeb6b8,brass=0xe3ab49,cream=0xfbf0d9,oak=0x9a6640,darkOak=0x6d452f,stone=0xe6dcc8,stoneShade=0xb9ad9c,red=0xc94f3d
// The shared kit takes every edge off every block. Laths, tiles and trim this
// thin never show it, so here they are plain boxes at a quarter of the cost.
export function railJoiner(seed:number):Joiner{
 const k=joiner(seed),eased=k.box
 k.box=(c,x,y,z,w,h,d,turn,vary)=>{
  if(Math.min(w,h,d)>=.13||w*h*d>.02)return eased(c,x,y,z,w,h,d,turn,vary)
  const g=new T.BoxGeometry(w,h,d);k.put(g,c,x,y,z,turn,vary);g.dispose()
 }
 return k
}
export type Ring=readonly (readonly [radius:number,height:number])[]
export function turned(k:Joiner,c:number,x:number,y:number,z:number,rows:Ring,segments=20,turn?:{rx?:number,ry?:number,rz?:number}){
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),segments);k.put(g,c,x,y,z,turn,.02);g.dispose()
}
export function hoop(k:Joiner,c:number,x:number,y:number,z:number,r:number,thick:number,turn?:{rx?:number,ry?:number,rz?:number},arc=Math.PI*2){
 const g=new T.TorusGeometry(r,thick,6,Math.max(12,Math.round(28*arc/(Math.PI*2))),arc);k.put(g,c,x,y,z,turn,.02);g.dispose()
}
// A smooth round plate facing z; the shared pole is only nine-sided.
export const disc=(k:Joiner,c:number,x:number,y:number,z:number,r:number,deep:number)=>turned(k,c,x,y,z,[[0,-deep/2],[r,-deep/2],[r,deep/2],[0,deep/2]],36,{rx:Math.PI/2})
// A flat outline given real thickness, standing in the xy plane from z to z+deep.
export function cut(k:Joiner,c:number,shape:T.Shape,z:number,deep:number,vary=.02,curve=14){
 const g=new T.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:false,curveSegments:curve});k.put(g,c,0,0,z,undefined,vary);g.dispose()
}
export function roundHead(w:number,h:number){
 const s=new T.Shape(),r=w/2
 s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,Math.PI,0,true);s.lineTo(r,0);s.closePath()
 return s
}
export function star(r:number,inner=.46,points=5){
 const s=new T.Shape()
 for(let i=0;i<points*2;i++){const a=Math.PI/2+i*Math.PI/points,q=i%2?r*inner:r;if(i)s.lineTo(Math.cos(a)*q,Math.sin(a)*q);else s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}
 s.closePath();return s
}
// A curved carriage roof: an arc of even thickness, run along z.
export function vault(k:Joiner,c:number,half:number,rise:number,y:number,length:number,thick=.09,z=0){
 const s=new T.Shape(),n=16,p=(i:number,d:number):[number,number]=>{const u=i/n*2-1;return [u*(half+d*.4),y+rise*Math.sqrt(Math.max(0,1-(u*.94)**2))+d-rise*.34]}
 for(let i=0;i<=n;i++){const [a,b]=p(i,thick);if(i)s.lineTo(a,b);else s.moveTo(a,b)}
 for(let i=n;i>=0;i--)s.lineTo(...p(i,0))
 s.closePath();const g=new T.ExtrudeGeometry(s,{depth:length,bevelEnabled:false});k.put(g,c,0,0,z-length/2,undefined,.01);g.dispose()
}
// Lit panes gathered so that a whole model glows with one draw.
export function panes(){
 const parts:T.BufferGeometry[]=[]
 const add=(g:T.BufferGeometry,x:number,y:number,z:number,ry=0)=>{
  const c=(g.index?g.toNonIndexed():g).applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));c.deleteAttribute('uv');parts.push(c)
 }
 return {add,
  box:(x:number,y:number,z:number,w:number,h:number,d:number,ry=0)=>add(new T.BoxGeometry(w,h,d),x,y,z,ry),
  flat:(s:T.Shape,x:number,y:number,z:number,ry=0)=>add(new T.ShapeGeometry(s,14),x,y,z,ry),
  light(parent:T.Object3D,color=0xffdf9c,day=.06,night=.95){
   if(!parts.length)return
   const m=new T.Mesh(mergeGeometries(parts));litGlass(m,color,day,night);m.name='rail-glow';parent.add(m)
   parts.forEach(g=>g.dispose())
  }
 }
}
export type Panes=ReturnType<typeof panes>
