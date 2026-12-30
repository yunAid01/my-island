import {Color,MathUtils,Vector3} from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {shoreRockGeometry,shoreRockShade} from '../land/shore-rock.ts'
import {height} from '../../world/land/terrain.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {coastDescent,hillPier} from '../../world/homestead/hill-park.ts'
export const coastBed=(x:number,z:number)=>height('home',x/span,z/span,0)*rise
export type Rock={x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,moss:boolean}
const stone=[0x9d9689,0xa49e8f,0x978f81,0xafa799],moss=new Color(0x708253)
export const rock=(k:Joiner,s:Rock,i:number)=>{
 const g=shoreRockGeometry(i+143,s.w,s.h,s.d),pos=g.getAttribute('position'),norm=g.getAttribute('normal'),rgb:number[]=[]
 const p=new Vector3(),col=new Color(),base=new Color(stone[i%stone.length]!)
 for(let j=0;j<pos.count;j++){
  p.fromBufferAttribute(pos,j)
  const seam=.92+.12*Math.sin(p.y*8+p.x*.7+Math.sin(p.z*4)),up=Math.max(0,norm.getY(j))
  const green=s.moss?MathUtils.clamp((p.y/s.h+.3)*.8+up*.2+.13*Math.sin(p.x*5+p.z*8+i),0,.78):0
  const shade=s.moss?seam*(.80+.20*MathUtils.smoothstep(p.y,-s.h,s.h)):shoreRockShade(s.y,p,0,s.yaw)
  col.copy(base).lerp(moss,green).multiplyScalar(shade);rgb.push(col.r,col.g,col.b)
 }
 k.within(s.x,s.y,s.z,{ry:s.yaw},()=>k.paintOwn(g,rgb));g.dispose()
}
// Strata lean into each graded bank, in varied loose clusters rather than
// evenly spaced planters. All rocks stay inside the existing reserved strip.
export function coastRockSites(){
 const r:Rock[]=[]
 for(const side of [-1,1]){
  for(const [i,z0] of [-139.25,-141.4,-142.2,-144.5,-147.6,-149.8,-151.1,-153.3,-154.3].entries()){
   const z=z0+.19*Math.sin(i*2.3+side),w=.42+.42*Math.abs(Math.cos(i*1.8+side)),h=.27+.34*Math.abs(Math.sin(i*2.7+side)),d=.52+.45*Math.abs(Math.sin(i*1.4+side))
   const x=coastDescent.x+side*(coastDescent.half+.47+Math.hypot(w,d)+.12*Math.sin(i*3.5))
   r.push({x,z,w,h,d,y:coastBed(x,z)-h*.36,yaw:.85*Math.sin(i*3.2+side),moss:z>-153})
  }
 }
 // Wave-worn rubble shelters the landward pier footing. A low buried boulder
 // supports each upper stone in deeper water; nothing enters the fishing edge.
 for(const [i,[x,z,w,h,d]] of [[12.7,-157.1,1.35,1.35,1.15],[13.6,-158.6,1.6,2.15,1.45],[18.7,-157.5,1.25,1.55,1.5],[19.8,-159.8,1.65,2.4,1.55],[14.1,-160.6,1.45,2.5,1.85],[17.8,-160.7,1.7,2.65,1.75]] .entries()){
  const bottom=coastBed(x!,z!),y=Math.min(-1.58-h!*.97,bottom+h!*.68),top=y+h!*.94
  r.push({x:x!,z:z!,w:w!,h:h!,d:d!,y,yaw:i*1.47,moss:false})
  if(top< -2.0){const upper=Math.min(1.45,(-1.58-top)*.6+.48),cy=Math.min(-1.58-upper*.97,top+upper*.33)
   r.push({x:x!+.18*Math.sin(i),z:z!+.22*Math.cos(i),w:w!*.73,h:upper,d:d!*.7,y:cy,yaw:i*2.3,moss:false})}
 }
 // Smaller exposed wash-line stones sit outside the platform's landward
 // edges, so the rough shore remains visible above the opaque sea shader.
 for(const [i,[x,z,w,h,d]] of [[11.65,-156.1,.94,.90,.72],[12.5,-156.55,.68,.58,.64],[20.7,-156.4,1.02,.92,.82],[21.15,-156.95,.64,.7,.68]].entries()){
  const y=Math.min(-1.35-h!*.97,coastBed(x!,z!)+h!*.38)
  r.push({x:x!,z:z!,w:w!,h:h!,d:d!,y,yaw:.8+i*1.8,moss:false})
 }
 return r
}
export function coastRocks(k:Joiner){coastRockSites().forEach((s,i)=>rock(k,s,i))}
export function coastPierPileBottom(x:number,z:number){return Math.min(hillPier.y-1.8,coastBed(x,z)-.28)}
