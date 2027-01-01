import * as T from 'three'
import {displays,freeEnd,nameSize,reachOf,spotSize,studioRoom as plan} from '../../world/photos/studio.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {blue,brass,stone,timber} from '../harbor-town/masonry.ts'
import {wallSign} from '../shops/shop-room.ts'
import {view} from './prints.ts'

// The long back wall: everybody's frames and names, a rail before them and benches to sit and look.
const cream=stone.white,back=-plan.z+.04
function frame(k:Joiner,x:number,y:number,w:number,h:number){
 k.box(timber,x,y,back,w,h,.06,undefined,.05);k.box(cream,x,y,back+.03,w-.09,h-.09,.02,undefined,0)
}
export function galleryWall(k:Joiner,root:T.Object3D,names:readonly string[]){
 for(const d of displays(names.length)){
  for(const p of d.spots)frame(k,p.x,p.y,spotSize.w,spotSize.h)
  k.box(timber,d.name.x,d.name.y,back,nameSize.w+.1,nameSize.h+.1,.07)
  wallSign(root,names[d.seat]!,nameSize.w,nameSize.h,d.name.x,d.name.y,back+.045,['#fffaf0','#e9b44a','#23508a'],90)
 }
 const reach=reachOf(names.length),end=freeEnd(names.length)
 // A brass lamp bar over everybody's frames, and pictures of the island where the wall ends stay free.
 for(const d of displays(names.length)){
  const x=(Math.min(...d.spots.map(p=>p.x))+Math.max(...d.spots.map(p=>p.x)))/2
  k.pole(brass,x,4.12,back+.3,.035,reach*2-.4,{rz:Math.PI/2})
  const n=Math.round(reach);for(let i=0;i<n;i++){const e=(i-(n-1)/2)*(reach*2-1.2)/(n-1);k.pole(brass,x+e,4.12,back+.15,.018,.3,{rx:Math.PI/2});k.pole(0xfff0b8,x+e,4.07,back+.3,.05,.9,{rz:Math.PI/2})}
 }
 if(end!==undefined)for(const e of [-1,1]){frame(k,e*end,2.9,2.1,1.4);view(k,e<0?0:4,e*end,2.9,back+.05,1.94,1.24);frame(k,e*end,1.62,1.3,.88);view(k,e<0?1:3,e*end,1.62,back+.05,1.16,.74)}
 // A low rail on round feet.
 for(const {x} of plan.stands.filter(s=>s.id==='wall')){
  const z=-6
  for(const e of [-2.6,0,2.6]){k.pole(blue.roof,x+e,.03,z,.15,.06);k.pole(brass,x+e,.38,z,.035,.7);k.ball(brass,x+e,.77,z,.065)}
  for(const e of [-1,1])k.tube(0xe8574f,.035,Array.from({length:9},(_,i)=>{const t=i/8;return [x+e*2.6*t,.66-.2*Math.sin(Math.PI*t),z] as const}),6)
 }
 for(const s of plan.stands.filter(s=>s.id==='bench')){
  for(const e of [-.85,.85])k.box(timber,s.x+e,.19,s.z,.12,.38,.44);k.box(timber,s.x,.39,s.z,2.3,.07,.58);k.box(s.x<0?blue.light:0xf7a3b5,s.x,.48,s.z,2.16,.12,.52)
 }
}
/** A wide soft rug, its ends round. */
export function rug(k:Joiner,x:number,z:number,w:number,d:number,colors:readonly [number,number,number]){
 for(const [i,c] of colors.entries()){const g=new T.CylinderGeometry(1,1,.02,40);g.scale(w/2-i*.17,1,d/2-i*.17);k.put(g,c,x,.016+i*.006,z,undefined,.01);g.dispose()}
}
// Two corners to sit down and turn the pages of an album.
export function lounge(k:Joiner){
 for(const s of plan.stands.filter(s=>s.id==='sofa')){
  const c=s.x<0?blue.roof:0xe8875f,soft=s.x<0?blue.light:0xf6b48f
  rug(k,s.x,s.z+1.15,4.6,3.7,[c,0xfff3d8,soft])
  k.box(c,s.x,.27,s.z,2.6,.34,.95);k.box(c,s.x,.62,s.z-.38,2.6,.74,.24);for(const e of [-1,1]){k.box(c,s.x+e*1.24,.45,s.z,.24,.5,.95);k.box(soft,s.x+e*.56,.49,s.z+.06,1.06,.16,.72);k.box(0xfff3d8,s.x+e*.72,.74,s.z-.14,.42,.4,.16,{rx:-.25,rz:e*.12})}
 }
 for(const s of plan.stands.filter(s=>s.id==='table')){
  for(const a of [-.55,.55])for(const b of [-.28,.28])k.box(cream,s.x+a,.2,s.z+b,.08,.4,.08)
  k.box(timber,s.x,.43,s.z,1.45,.07,.85)
  for(const [e,c] of [[-.34,0xe8574f],[.3,0x5f9f63]] as const)k.within(s.x+e,.47,s.z,{ry:e*.5},()=>{k.box(c,0,.03,0,.5,.06,.4);k.box(0xfffdf4,0,.065,0,.44,.02,.35);for(const u of [-.11,.11])k.within(u,.08,0,{rx:-Math.PI/2},()=>view(k,e<0?1:4,0,0,0,.17,.24))})
 }
}
