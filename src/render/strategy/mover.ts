import * as T from 'three'
import {slapSound} from '../cards/table/card-sound.ts'
import type {Errand} from './carry.ts'

export type Body={v:number,mesh:T.Group,at:number}
export type Who='me'|'rival'
type Job=Errand&{by:Who,body:Body,start:T.Vector3,end:T.Vector3,since:number,held:boolean,down:boolean}
// Slow enough to follow with the eyes: a piece rises, glides over and settles.
const times={rise:.22,glide:.95,rest:.2},lift=.2
const smooth=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t)
type Table={turn:T.Group,calm:boolean,small:number,top():number,piece(v:number):T.Group,held(b:Body):boolean}
// Pieces move one after another, never two at once.
export function pieceMover(settled:()=>void,o:Table){
 let jobs:Job[]=[],landed=-9,lean=0
 function land(j:Job,now:number){
  slapSound();if(!o.calm)landed=now
  if(j.becomes){
   // A pawn that arrived turns into what was chosen.
   o.turn.remove(j.body.mesh);j.body.v=j.becomes;j.body.mesh=o.piece(j.becomes)
  }
  j.body.mesh.position.copy(j.end)
 }
 return {
  busy:()=>jobs.length>0,landed:()=>landed,
  // How far a friend bends over the board while their piece travels.
  lean:(dt:number)=>lean+=((jobs[0]?.by==='rival'?1:0)-lean)*Math.min(1,dt*5),
  carries:(b:Body)=>jobs.some(j=>j.body===b),
  add(e:Errand,by:Who,body:Body,end:T.Vector3){jobs.push({...e,by,body,start:new T.Vector3(),end,since:0,held:false,down:false})},
  clear(){jobs=[]},
  // True while something is still on its way.
  step(now:number){
   const j=jobs[0];if(!j)return false
   const {mesh}=j.body
   if(!j.since){j.since=now;j.start.copy(mesh.position);j.held=o.held(j.body)||mesh.position.y>o.top()+.01}
   const speed=o.calm?.5:1,rise=(j.held?.05:times.rise)*speed,glide=times.glide*speed,t=now-j.since,k=smooth((t-rise)/glide)
   if(t<rise+glide){
    // Up first, then across, then down over the last stretch.
    const high=Math.max(j.start.y,j.end.y,o.top())+lift,up=smooth(t/(rise+glide*.22)),down=smooth((k-.72)/.28)
    mesh.position.lerpVectors(j.start,j.end,k).setY((j.start.y+(high-j.start.y)*up)*(1-down)+j.end.y*down)
    if(j.to==='tray')mesh.scale.setScalar(1+(o.small-1)*k)
   }else if(!j.down){j.down=true;if(j.to==='tray')mesh.scale.setScalar(o.small);land(j,now)}
   if(t>=rise+glide+times.rest*speed){jobs.shift();if(!jobs.length)settled()}
   return true
  }
 }
}
