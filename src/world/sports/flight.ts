import {courts,futsal,hoops,tennis,type Sport} from './courts.ts'

/** Court metres: u along the court, v across it, h above the floor. */
export type Spot={u:number,v:number,h:number}
export type Launch={from:Spot,speed:Spot}
export type Touch='floor'|'net'|'wall'|'rim'|'board'|'post'|'save'|'hoop'|'goal'|'out'
export type Mark=Spot&{t:number,what:Touch}
export type Flight={long:number,at:(t:number)=>Spot&{spin:number},marks:readonly Mark[]}
export const gravity=12
const step=1/120,keep=2,most=7
export const ballSize:Record<Sport,number>={tennis:.09,hoops:.2,futsal:.17}
const bounce:Record<Sport,number>={tennis:.72,hoops:.74,futsal:.55}
const roll:Record<Sport,number>={tennis:1.6,hoops:1.5,futsal:1.9}
const wall=.22
const {abs,sign,hypot,max,min}=Math

/** The keeper stands a little towards the ball and may dive so far, so fast. */
export const keeperLine=futsal.long-.45,keeperReach=.5
const keeperPace=2.4,reaction=.2
export const keeperStand=(v:number)=>max(-.75,min(.75,v*.3))
export function keeperAt(from:Spot,speed:Spot,side:number,t:number){
 const stand=keeperStand(from.v)
 if(speed.u*side<=.5)return stand
 const arrive=(side*keeperLine-from.u)/speed.u,goal=max(-1.15,min(1.15,from.v+speed.v*arrive*.97))
 const run=max(0,t-reaction)*keeperPace
 return stand+sign(goal-stand)*min(abs(goal-stand),run)
}

/** Every page works the same ball out from the same launch: fixed steps, no chance. */
export function fly(sport:Sport,{from,speed}:Launch):Flight{
 const r=ballSize[sport],marks:Mark[]=[],path:number[]=[],wallU=courts[sport].w-wall,wallV=courts[sport].d-wall
 let {u,v,h}=from,{u:du,v:dv,h:dh}=speed,rolling=false,spin=0,t=0,caught=false,scored=false
 const mark=(what:Touch)=>{marks.push({t,u,v,h,what})}
 h=max(r,h)
 for(let n=0;t<most;n++,t=n*step){
  if(n%keep===0)path.push(u,v,h,spin)
  const pu=u,ph=h
  if(rolling){
   const s=hypot(du,dv),next=max(0,s-roll[sport]*step)
   if(s<.02)break
   du*=next/s;dv*=next/s
  }else dh-=gravity*step
  u+=du*step;v+=dv*step;h+=rolling?0:(dh+gravity*step/2)*step
  spin+=hypot(du,dv)*step/r
  if(h<r&&!rolling){
   h=r;mark('floor');dh=-dh*bounce[sport];du*=.86;dv*=.86
   if(dh<.55){dh=0;rolling=true}
  }
  if(sport==='tennis'&&pu*u<=0&&pu!==u&&h<tennis.net+r&&abs(v)<tennis.post){
   // The cord is soft: the ball drops on the side it came from.
   u=sign(pu||-du)*(r+.03);du*=-.12;dv*=.2;mark('net')
  }
  if(sport==='hoops')rims(ph)
  if(sport==='futsal'&&goals(pu))continue
  if(abs(u)>wallU-r&&du*u>0&&!scored){u=sign(u)*(wallU-r);du*=-.6;mark('wall')}
  if(abs(v)>wallV-r&&dv*v>0){v=sign(v)*(wallV-r);dv*=-.6;mark('wall')}
 }
 path.push(u,v,h,spin)
 function rims(ph:number){
  const s=sign(u)||1,top=hoops.high,x=abs(u)
  // The backboard is a flat plate over the ring.
  if(x>hoops.board-r&&x<hoops.board+.25&&du*s>0&&abs(v)<.85&&h>top-.12&&h<top+1.05){u=s*(hoops.board-r);du*=-.68;mark('board')}
  const a=abs(u)-hoops.rim,off=hypot(a,v)
  if(ph>=top&&h<top&&off<hoops.ring-.05&&dh<0){
   mark('hoop');caught=true
   // The net takes the speed out of it.
   du*=.18;dv*=.18;dh*=.45
  }
  if(caught||off<.001)return
  const nu=a/off,nv=v/off,ringGap=off-hoops.ring,up=h-top,d=hypot(ringGap,up)
  if(d<r*.82&&d>1e-6){
   const x1=nu*ringGap/d*s,x2=nv*ringGap/d,x3=up/d,into=du*x1+dv*x2+dh*x3
   if(into<0){
    du-=1.58*into*x1;dv-=1.58*into*x2;dh-=1.58*into*x3
    if(marks.at(-1)?.what!=='rim'||t-marks.at(-1)!.t>.06)mark('rim')
   }
   const push=r*.82-d;u+=x1*push;v+=x2*push;h+=x3*push
  }
 }
 function goals(pu:number){
  const s=sign(u)||1,line=futsal.long
  if(scored){
   // Caught in the netting behind the line.
   if(abs(u)>line+futsal.depth-r&&du*s>0){u=s*(line+futsal.depth-r);du*=-.15}
   if(abs(v)>futsal.goal-r&&dv*v>0){v=sign(v)*(futsal.goal-r);dv*=-.2}
   return true
  }
  if(!caught&&du*s>.5&&abs(pu)<keeperLine-.05&&abs(u)>=keeperLine-.05&&h<1.35){
   const at=keeperAt(from,speed,s,t),gap=v-at
   if(abs(gap)<keeperReach*(h>1.05?.72:1)){
    caught=true;u=s*(keeperLine-.08);du*=-.34;dv=dv*.3+sign(gap||1)*1.5;dh=max(1.1,abs(dh)*.3);rolling=false;mark('save')
   }
  }
  if(abs(pu)<line&&abs(u)>=line){
   const a=abs(v),post=abs(a-futsal.goal)<r+.05&&h<futsal.high,bar=a<futsal.goal&&abs(h-futsal.high)<r+.04
   if(post||bar){u=s*(line-.02);du*=-.62;if(bar)dh=-abs(dh)*.6;else dv*=.8;mark('post');return true}
   if(a<futsal.goal&&h<futsal.high){scored=true;du*=.5;mark('goal')}
  }
  return false
 }
 const count=path.length/4,pace=step*keep,long=(count-1)*pace
 return {long,marks,at(time){
  const f=max(0,min(count-1,time/pace)),i=min(count-2,Math.floor(f)),w=f-i,a=i*4
  const mix=(k:number)=>path[a+k]!+(path[a+4+k]!-path[a+k]!)*w
  return count<2?{u:path[0]!,v:path[1]!,h:path[2]!,spin:0}:{u:mix(0),v:mix(1),h:mix(2),spin:mix(3)}
 }}
}

/** The speed that carries a ball from one spot to another in so many seconds. */
export const carry=(from:Spot,to:Spot,seconds:number):Spot=>({
 u:(to.u-from.u)/seconds,v:(to.v-from.v)/seconds,h:(to.h-from.h)/seconds+gravity*seconds/2})
