import * as T from 'three'
import {box,oval,group,batch,shape} from '../pets/toys.ts'
import {displayTank,itemModel} from './kit.ts'
import type {ProjectKind} from '../../world/construction/catalog.ts'
const wood=0xa67a53,oak=0x6f4e39,cream=0xffe5bd,blue=0x649dab,roof=0x9cb493,glass=0x9cd5d4,stone=0x9eaaa4,green=0x72ac78,red=0xd69472
const four=new T.ConeGeometry(.7,1,4),cyl=new T.CylinderGeometry(.5,.5,1,14)
function slab(g:T.Group,w=5,d=4){
 box(g,stone,0,.11,0,w,.22,d)
 for(let i=0;i<12;i++)box(g,i%2?wood:0xb58a61,0,.26,(i-5.5)*d/12,w-.2,.13,d/12-.025)
}
function window(g:T.Group,x:number,y:number,z:number,w=1,h=1){
 box(g,oak,x,y,z,w+.15,h+.15,.13);box(g,glass,x,y,z+.075,w,h,.1)
 box(g,cream,x,y,z+.14,.1,h,.07);box(g,cream,x,y,z+.14,w,.1,.07)
}
function roofPair(g:T.Group,w:number,d:number,y:number,c=roof){
 for(const side of [-1,1]){
  const r=box(g,c,side*w*.26,y,0,w*.6,.22,d+.35);r.rotation.z=-side*.37
  for(let i=0;i<7;i++){const t=box(g,i%2?c:0x84aa9c,side*w*.26,y+.13,(i-3)*(d+.25)/7,w*.6,.035,.065);t.rotation.z=-side*.37}
 }
 box(g,oak,0,y+w*.105,0,.22,.22,d+.45)
}
export function cottage(parent:T.Object3D,level=0,color=cream){
 const g=group(parent),w=4.5+level*1.2,d=3.5+level*.65,h=2.5+(level===3?1.05:0)
 slab(g,w+.45,d+.45)
 box(g,color,0,h/2+.32,0,w,h,d)
 for(let i=0;i<Math.floor(h/.32);i++){for(const z of [-d/2,d/2])box(g,wood,0,.48+i*.32,z,w,.023,.028);for(const x of [-w/2,w/2])box(g,wood,x,.48+i*.32,0,.028,.023,d)}
 for(const x of [-w/2+.12,w/2-.12])for(const z of [-d/2+.12,d/2-.12])box(g,oak,x,h/2+.32,z,.18,h+.15,.18)
 box(g,oak,-.6,1.28,d/2+.08,.85,1.88,.15);box(g,wood,-.6,1.28,d/2+.19,.72,1.78,.1)
 oval(g,cream,-.35,1.24,d/2+.26,.06)
 window(g,w*.25,1.57,d/2+.09,1.1,1.05)
 if(level)window(g,-w*.34,1.57,d/2+.09,.68,.9)
 if(level===3){window(g,-w*.27,2.93,d/2+.09,.9,.73);window(g,w*.27,2.93,d/2+.09,.9,.73)}
 roofPair(g,w,d,h+.59,blue)
 box(g,stone,w*.33,h+.8,-d*.24,.4,1.2,.38)
 box(g,wood,-.6,.21,d/2+.38,1.05,.22,.65)
 batch(g,true);return g
}
export function facility(parent:T.Object3D,kind:ProjectKind){
 const g=group(parent);g.name=kind
 if(kind==='cafe'){const inner=group(g);cottage(inner,1,cream);const f=group(g,0,0,2.95)
  for(const x of [-1.65,1.65]){box(f,oak,x,1.27,0,.12,2.47,.12);shape(f,cyl,cream,x,.69,.24,1,.13,1);shape(f,cyl,oak,x,.35,.24,.16,.7,.16)}
  for(let i=0;i<9;i++)box(f,i%2?red:cream,(i-4)*.37,2.48,0,.37,.1,1.3)
  box(f,oak,0,2.68,-.72,1.5,.37,.12)
 }else if(kind==='deck'){const dock=itemModel(g,'dock');dock.scale.set(2.25,1,1.5);for(const x of [-1.8,1.8]){const l=itemModel(g,'lantern');l.position.set(x,0,1.8)}
 }else if(kind==='aquarium'){slab(g,5.6,4.75);box(g,blue,0,.58,-1.9,5.6,.46,.65)
  const tank=displayTank(g);tank.scale.setScalar(1.8);tank.position.set(0,.35,.05)
  const bench=itemModel(g,'bench');bench.position.set(0,.32,1.8)
  for(const x of [-2.5,2.5]){box(g,oak,x,1.6,0,.14,2.7,.14);box(g,glass,x,1.85,-.8,.16,1.65,2.25)}
  const canopy=group(g,0,0,-1.1);roofPair(canopy,5.3,2,3.2,blue)
 }else if(kind==='conservatory'){slab(g,5.2,4.3)
  for(const x of [-2.45,2.45])for(const z of [-1.9,1.9])box(g,oak,x,1.66,z,.16,2.9,.16)
  for(const x of [-1.8,0,1.8]){const f=itemModel(g,'flowers');f.position.set(x,.32,-.7);f.scale.setScalar(1.25)}
  for(const side of [-1,1]){box(g,glass,side*2.5,1.8,-.35,.12,2.7,3.25);box(g,oak,side*2.5,2.95,0,.15,.15,4)}
  roofPair(g,5.2,4.3,3.55,green)
 }else if(kind==='camp'){slab(g,5.3,4.3);for(const x of [-1.3,1.3]){
  const tent=shape(g,four,x<0?red:blue,x,1.12,0,2.05,1.65,2.4);tent.rotation.y=Math.PI/4
  box(g,oak,x,.6,1.5,.64,.65,.08)
  const seat=itemModel(g,'log');seat.position.set(x,.32,1.5);seat.scale.setScalar(.75)
 }}else if(kind==='tower'){slab(g,3.6,3.6);for(const x of [-1.4,1.4])for(const z of [-1.4,1.4])box(g,oak,x,2.2,z,.29,4.2,.29)
   box(g,wood,0,3.4,0,3.2,.2,3.2);for(const x of [-1.55,1.55])box(g,wood,x,3.92,0,.12,1,3.2)
   for(const z of [-1.55,1.55])box(g,wood,0,3.92,z,3.2,1,.12);roofPair(g,3.6,3.6,4.68,red)
   for(let i=0;i<9;i++)box(g,wood,0,.45+i*.37,1.8,1.1,.1,.16)
 }else if(kind==='park'){slab(g,5.5,4);box(g,green,0,.37,0,4.9,.08,3.4)
  for(const x of [-1.65,1.65]){const t=itemModel(g,'tree');t.position.set(x,.42,-.8)}
  const b=itemModel(g,'bench');b.position.set(0,.42,1.15)
 }else {slab(g,6,5);box(g,green,0,.32,0,5.75,.15,4.75);for(const x of [-2.85,2.85])for(let i=0;i<7;i++)box(g,stone,x,.04,i*.66-1.98,.3,.4,.62)}
 return g
}
export function scaffold(parent:T.Object3D){
 const g=group(parent)
 for(const x of [-2.6,2.6])for(const z of [-2.2,2.2]){box(g,stone,x,.1,z,.42,.2,.42);box(g,wood,x,1.75,z,.16,3.3,.16)}
 for(const z of [-2.2,2.2]){box(g,oak,0,2.48,z,5.3,.16,.16)
   for(const s of [-1,1])box(g,wood,0,1.3,z+s*.12,5.65,.12,.12).rotation.z=s*.37}
 for(let i=0;i<6;i++)box(g,i%2?red:cream,-1.9+i*.2,.5,2.65,.19,.34,.17)
 for(let i=0;i<3;i++)box(g,wood,1.4,.17+i*.18,2.6,1.5,.15,.5)
 batch(g,true);return g
}
