import * as T from 'three'
import type {Point,Sculpture,Stroke} from '../../monsters/monster-sculpt.ts'
import {hide} from '../../monsters/monster-hide.ts'
import {ink,ivory,sides} from '../../monsters/monster-species.ts'

/** How one joint moves: legs step on the ground, the others hang on the body. */
export type Move='leg'|'arm'|'wing'|'tail'|'trunk'|'spin'|'roll'|'jaw'|'sweep'|'still'
export type Joint={name:string,at:Point,move:Move,draw:(p:Sculpture)=>void,s?:number,sign?:number,on?:'ground'|'head',rough?:number}
/** One new kind: a trunk, a head with its eyes, and whatever moves on them. */
export type Plan={y:number,rate:number,rough?:number,air?:boolean,sway?:number,torso:(p:Sculpture)=>void,
 head:{at:Point,scale?:number,draw:(p:Sculpture)=>void,eyes:(p:Sculpture)=>void},joints:Joint[]}

const {sin,cos,PI}=Math
/** A body that stands upright: rings from bottom to top, paler down the front. */
export function upright(p:Sculpture,rings:[y:number,wide:number,deep:number,z?:number][],coat:number,belly=coat,bib=.62,n=16){
 p.surface(n,rings.length-1,(u,t)=>{
  const [y,w,d,z=0]=rings[Math.round(t*(rings.length-1))]!,a=(u-.5)*2*PI
  return new T.Vector3(w*sin(a),y,z+d*cos(a))
 },(u,t)=>cos((u-.5)*2*PI)>bib&&t<.86?belly:coat)
}
/** The glossy eyes that every monster of the islands has. `one` puts a single eye in the middle. */
export function eyes(p:Sculpture,x:number,y:number,z:number,r:number,iris:number,turn=.32,one=false){
 for(const s of one?[0]:sides){
  p.part('bead',ink,x*s,y,z,r*1.14,r*1.19,r*.57,0,0,s*turn)
  p.part('bead',iris,x*s,y,z+r*.24,r,r*1.06,r*.46,0,0,s*turn)
  p.part('bead',ink,x*s-s*.004,y+r*.07,z+r*.45,r*.86,r*.92,r*.35,0,0,s*turn)
  p.part('bead',ivory,x*s-r*.22,y+r*.37,z+r*.8,r*.29,r*.28,r*.12)
 }
}
export function smile(p:Sculpture,y:number,z:number,w=.1,r=.009){
 p.stroke(ink,[[-w,y+.03,z-.03,r*.6],[-w*.5,y-.005,z-.004,r],[0,y+.008,z,r],[w*.5,y-.005,z-.004,r],[w,y+.03,z-.03,r*.6]],ink,5)
}
/** Slanted brows, for those who look for trouble. */
export function brows(p:Sculpture,c:number,x:number,y:number,z:number,w=.1,drop=.05){
 for(const s of sides)p.stroke(c,[[s*(x-w*.6),y-drop,z+.01,.022],[s*x,y,z,.03],[s*(x+w*.6),y+drop*.5,z-.03,.014]],c,6)
}
export function skull(p:Sculpture,w:number,h:number,z:number,coat:number,belly=ivory,nose=.4,edge=.9){
 hide(p,[[-.27,0,0,0],[-.14,w*.84,-h*.84,h],[.05,w,-h,h],[.19,w*.78,-h*.8,h*.7],[z,w*nose,-h*.62,h*.18],[z+.03,0,-h*.25,-h*.25]],coat,belly,edge)
}
export function ears(p:Sculpture,x:number,y:number,z:number,w:number,h:number,coat:number,inner:number,out=.5,round=false){
 for(const s of sides){
  if(round){p.part('bead',coat,s*x,y,z,w,h,w*.6);p.part('bead',inner,s*x,y-.01,z+w*.36,w*.62,h*.62,w*.36)}
  else{p.part('shield',coat,s*x,y,z,w,h,w,PI-s*out);p.part('shield',inner,s*x,y-.012,z+w*.42,w*.64,h*.7,w*.74,PI-s*out)}
 }
}
/** Four, two or six legs: `spots` holds how far out and along each pair stands. */
export function legs(spots:[x:number,z:number][],h:number,r:number,coat:number,foot:number,toe:number|null=ivory,flat=false):Joint[]{
 return spots.flatMap(([x,z],i)=>sides.map(s=>({name:'leg-'+i+s,at:[s*x,0,z] as Point,move:'leg' as const,on:'ground' as const,s,sign:(i%2?-1:1)*s,draw:(p:Sculpture)=>{
  p.stroke(coat,[[0,h+.05,0,r*1.2],[0,h*.62,z<0?-.03:.02,r*1.05],[0,.13,-.01,r*.86],[0,.08,.03,r*.84]],coat,8)
  p.part('bead',foot,0,r*.72,.045,r*1.22,r*.72,r*(flat?1.9:1.5))
  if(toe!==null)for(const j of [-1,0,1])p.part('bead',toe,j*r*.62,r*.42,.045+r*(flat?1.62:1.24),r*.34,r*.36,r*.42)
 }})))
}
/** Thin jointed legs of crabs, beetles and scorpions. */
export function stilts(rows:number[],x:number,h:number,reach:number,c:number,tip:number):Joint[]{
 return rows.flatMap((z,i)=>sides.map(s=>({name:'leg-'+i+s,at:[s*x,0,z] as Point,move:'leg' as const,on:'ground' as const,s,sign:(i%2?-1:1)*s,draw:(p:Sculpture)=>{
  const lean=z*.3
  p.stroke(c,[[0,h,0,.055],[s*reach*.5,h+.12,lean*.4,.052],[s*reach*.82,h*.62,lean*.8,.036],[s*reach,0,lean,.008]],tip,7)
 }})))
}
export const pair=(name:string,move:Move,at:Point,draw:(p:Sculpture,s:number)=>void,on?:Joint['on'],rough?:number):Joint[]=>
 sides.map(s=>({name:name+s,at:[at[0]*s,at[1],at[2]] as Point,move,s,on,rough,draw:(p:Sculpture)=>draw(p,s)}))
export const solo=(name:string,move:Move,at:Point,draw:(p:Sculpture)=>void,on?:Joint['on'],rough?:number):Joint=>({name,at,move,draw,on,rough})
/** A curl that winds inwards, as on snail shells, horns and tails. */
export function curl(turns:number,from:number,to:number,thick:number,thin:number,place:(a:number,r:number,t:number)=>Point,n=12):Stroke[]{
 return Array.from({length:n},(_,i)=>{const t=i/(n-1);return [...place(t*turns*2*PI,from+(to-from)*t,t),thick+(thin-thick)*t] as Stroke})
}
