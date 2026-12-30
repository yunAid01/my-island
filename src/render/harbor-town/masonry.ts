import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {slope} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import type {Kit} from '../shops/shop-room.ts'

// The one stone, blue and brass that the whole white harbour is made of.
export const stone={white:0xfbf5e8,warm:0xf1e7d2,cool:0xe3e3dc,shade:0xc9c8bd,wet:0x8fa49c,deep:0x5f7d7b}
export const blue={deep:0x23508a,roof:0x3a7fc4,light:0x67a6dd},brass=0xe9b44a,timber=0x9a6640,rope=0xe4cd9c
const pick=(k:Kit,list:readonly number[])=>list[Math.floor(k.roll()*list.length)]!
// A dressed sea wall from one point to another; its outside is on the left
// hand when you walk from a to b. Lower courses are wet and weedy.
export function seaWall(k:Kit,ax:number,az:number,bx:number,bz:number,down=2.9){
 const length=Math.hypot(bx-ax,bz-az),courses=Math.round(down/.52),tall=down/courses
 k.within(ax,0,az,{ry:-Math.atan2(bz-az,bx-ax)},()=>{
  for(let j=0;j<courses;j++){
   const y=-.16-(j+.5)*tall
   for(let at=j%2?-.6:0;at<length-.05;){
    const size=1.05+.55*k.roll(),from=Math.max(0,at),to=length-at-size<.5?length:Math.min(length,at+size)
    if(to-from>.12)k.box(j<2?pick(k,[stone.white,stone.warm,stone.cool]):j<4?pick(k,[stone.wet,stone.shade]):stone.deep,(from+to)/2,y,.02+.05*k.roll(),to-from-.03,tall-.03,.3,undefined,.06)
    at=to
   }
  }
  // Coping stones overhang a little and carry the edge line.
  const n=Math.max(1,Math.round(length/1.5))
  for(let i=0;i<n;i++)k.box(stone.white,(i+.5)*length/n,-.05,-.02,length/n-.03,.22,.52,undefined,.03)
 })
}
export function floor(k:Kit,l:number,r:number,b:number,f:number,size=1.15){
 k.box(stone.shade,(l+r)/2,-.6,(b+f)/2,r-l,1.05,f-b)
 k.within((l+r)/2,0,0,{},()=>k.paving(stone.warm,-.035,(b+f)/2,r-l,f-b,Math.max(1,Math.round((f-b)/(size*.72))),size))
}
// Low posts with a double rope between them.
export function railing(k:Kit,ax:number,az:number,bx:number,bz:number){
 const length=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(length/1.9))
 k.within(ax,0,az,{ry:-Math.atan2(bz-az,bx-ax)},()=>{
  for(let i=0;i<=n;i++){
   const x=i*length/n
   k.box(stone.white,x,.4,0,.27,.8,.27);k.box(blue.roof,x,.83,0,.36,.1,.36);k.ball(brass,x,.92,0,.07)
   if(i<n)for(const y of [.35,.66]){const g=length/n;k.tube(rope,.03,[[x+.12,y,0],[x+g/2,y-.12,0],[x+g-.12,y,0]],5)}
  }
 })
}
// A tiled dome on a round drum, with a brass finial.
export function dome(k:Kit,x:number,y:number,z:number,r:number,drum:number,step:number,lift=1){
 k.within(x,y,z,{},()=>{
  const n=Math.max(5,Math.round(r*1.35/step*1.5)),line=Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI/2;return [r*Math.sin(a),r*lift*Math.cos(a)] as const})
  if(drum){
   turned(k,stone.white,0,0,0,[[r*.93,0],[r*.93,drum]],32)
   turned(k,stone.warm,0,drum-.14,0,[[r*.93,0],[r*1.05,.05],[r*1.05,.16],[r*.93,.18]],32)
  }
  k.spire({line,y:drum,colors:[blue.roof,blue.light,blue.roof,blue.deep],tile:'round',step})
  turned(k,brass,0,drum+r*lift-.02,0,[[.17*r**.4,0],[.12*r**.4,.09],[.05,.14],[.05,.3],[.13,.38],[.13,.5],[.03,.6],[0,.85]],14)
 })
}
export function turned(k:Kit,c:number,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],segments=24){
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),segments);k.put(g,c,x,y,z,undefined,.02);g.dispose()
}
// The outline of a round-headed opening, w wide and h high, feet at y 0.
export function archShape(w:number,h:number){
 const s=new T.Shape(),r=w/2
 s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,Math.PI,0,true);s.lineTo(r,0);s.closePath()
 return s
}
// Arch stones round an opening, standing on two slim jambs.
export function archTrim(k:Kit,c:number,w:number,h:number,z:number,thick=.16,deep=.2,key=brass){
 const r=w/2,n=Math.max(7,Math.round(r*7))|1
 for(const s of [-1,1])k.box(c,s*(r+thick/2),(h-r)/2,z,thick,h-r,deep)
 for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI;k.box(i===(n-1)/2?key:c,-Math.cos(a)*(r+thick/2),h-r+Math.sin(a)*(r+thick/2),z+(i===(n-1)/2?.02:0),thick*(i===(n-1)/2?1.35:1),Math.PI*(r+thick/2)/n+.015,deep,{rz:-a+Math.PI})}
}
// Panes gathered over a whole district and lit with a single draw.
export function lamps(){
 const parts:T.BufferGeometry[]=[]
 return {
  add(g:T.BufferGeometry,x:number,y:number,z:number,ry=0){const c=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));c.deleteAttribute('uv');parts.push(c)},
  box(x:number,y:number,z:number,w:number,h:number,d:number,ry=0){this.add(new T.BoxGeometry(w,h,d),x,y,z,ry)},
  arch(w:number,h:number,x:number,y:number,z:number,ry=0){this.add(new T.ShapeGeometry(archShape(w,h),10),x,y,z,ry)},
  light(parent:T.Object3D,color=0xffdf9c,day=0,night=.95){if(!parts.length)return;const m=new T.Mesh(mergeGeometries(parts));litGlass(m,color,day,night);parent.add(m);return m}
 }
}
export type Lamps=ReturnType<typeof lamps>
export function lampPost(k:Kit,glow:Lamps,x:number,z:number,post=blue.deep,cap=blue.roof){
 turned(k,stone.white,x,0,z,[[.24,0],[.24,.12],[.15,.24],[.13,.5]],12);k.pole(post,x,1.45,z,.055,2);k.box(brass,x,2.42,z,.3,.07,.3)
 glow.box(x,2.64,z,.22,.34,.22);k.cone(cap,x,2.94,z,.25,.24)
}
export const eaves=slope
