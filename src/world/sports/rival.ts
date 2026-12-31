import {futsal,hoops,type Sport} from './courts.ts'
import {type Spot} from './flight.ts'
import {attack,field,flightOf,judge,server,waiting,carryOver,type Play,type Side,type Walk} from './rules.ts'
import {kick,shoot,serveLine,stroke,sweet} from './shots.ts'
import type {Launch} from './flight.ts'

/** Somebody of the island who plays along until a friend takes that side. Only
 * one page thinks for them; the others see the walk and the plays it sends. */
export const pace:Record<Sport,number>={tennis:5,hoops:3.5,futsal:3.7}
type Point={u:number,v:number}
export const walkEnd=(sport:Sport,w:Walk)=>w.at+1000*Math.hypot(w.to[0]-w.from[0],w.to[1]-w.from[1])/pace[sport]
export function walkAt(sport:Sport,w:Walk,now:number):Point{
 const all=walkEnd(sport,w)-w.at,f=all<=0?1:Math.max(0,Math.min(1,(now-w.at)/all))
 return {u:w.from[0]+(w.to[0]-w.from[0])*f,v:w.from[1]+(w.to[1]-w.from[1])*f}
}
export type Plan={go?:Point,take?:true,launch?:Launch}
type View={sport:Sport,side:Side,play:Play|undefined,now:number,me:Point,mine:boolean,holder?:Point,ball:Spot,others:readonly Point[],roll:()=>number}
/** On the field, and in futsal not in the keepers' way. */
const inside=(sport:Sport,p:Point,loose=false):Point=>{const far=!loose&&sport==='futsal'&&Math.abs(p.v)<1.7?futsal.long-1.75:field[sport][0];return {u:Math.max(-far,Math.min(far,p.u)),v:Math.max(-field[sport][1],Math.min(field[sport][1],p.v))}}

/** Where and when the rival can best meet a ball that landed on their side. */
export function meeting(play:Play,side:Side){
 if(!play.launch||play.side===side)return
 const v=judge('tennis',play),f=flightOf('tennis',play.launch)
 if(v?.why!=='in')return
 const first=f.marks.find(m=>m.what==='floor')!
 for(let t=first.t+.12;t<v.t;t+=.04){const p=f.at(t);if(p.h>.75||t+.04>=v.t||Math.abs(p.u)>8.9)return {t,p}}
}
export function rivalMind(){
 let seq=-1,wait=0,miss=false,aim:Point|undefined,since=0,next=0
 return ({sport,side,play,now,me,mine,holder,ball,others,roll}:View):Plan=>{
  const age=play?(now-play.at)/1000:99,idle=waiting(sport,play,age)
  const fresh=(play?.seq??-2)!==seq
  if(fresh){seq=play?.seq??-2;since=now;aim=undefined;wait=.35+roll()*.5;miss=sport==='tennis'&&roll()<.13}
  const goal=attack(side)*(sport==='hoops'?hoops.rim:futsal.long)
  if(sport==='tennis'){
   const home={u:side*6.8,v:0}
   if(idle){
    if(server(carryOver(sport,play,age))!==side)return {go:home}
    if(!next)next=now+1500
    if(now<next)return {go:{u:side*serveLine,v:1}}
    next=0
    return {launch:stroke({u:side*serveLine,v:me.v,h:2.15},side,{u:0,v:(roll()-.5)*1.5},1)}
   }
   next=0
   const m=play&&meeting(play,side)
   if(!m)return {go:home}
   const stand=inside(sport,{u:m.p.u+side*.35,v:m.p.v+.55})
   if(age<.22)return {}
   if(age<m.t)return {go:stand}
   if(age<m.t+.2&&!miss&&Math.hypot(me.u-stand.u,me.v-stand.v)<1.1){
    const wide=roll()<.1
    return {launch:stroke(m.p,side,{u:-side*(roll()<.4?1:roll()<.15?-1:0),v:(roll()*2-1)*.95},wide?.25:.95,roll()*2-1)}
   }
   return {}
  }
  const foe=others.reduce<Point|undefined>((a,b)=>!a||Math.hypot(b.u-me.u,b.v-me.v)<Math.hypot(a.u-me.u,a.v-me.v)?b:a,undefined)
  if(mine){
   const far=Math.hypot(goal-me.u,me.v),held=(now-since)/1000
   if(!aim||Math.hypot(aim.u-me.u,aim.v-me.v)<.25&&far>(sport==='hoops'?5:6)){
    const r=sport==='hoops'?1.8+roll()*2.6:3+roll()*2.2,a=(roll()-.5)*2.1
    aim=inside(sport,{u:goal-Math.sign(goal)*r*Math.cos(a),v:r*Math.sin(a)})
   }
   const there=Math.hypot(aim.u-me.u,aim.v-me.v)<.3
   if(held>1&&(there||held>4.5)&&far<(sport==='hoops'?6:7)){
    if(sport==='hoops'){
     const crowd=foe&&Math.hypot(foe.u-me.u,foe.v-me.v)<1.3?1:0
     return {launch:shoot(me,side,sweet+(roll()-.5)*.34,crowd,roll()*2-1)}
    }
    const v=(roll()<.5?-1:1)*(.75+roll()*.6),yaw=Math.atan2(goal-me.u,v-me.v)
    return {launch:kick(me,yaw,.55+roll()*.35)}
   }
   return {go:aim}
  }
  if(age<wait&&fresh)return {}
  if(holder){
   // Stay between the ball and the own goal, and now and then try to take it.
   const own=-goal,u=own-holder.u,l=Math.hypot(u,holder.v)||1
   const guard=inside(sport,{u:holder.u+u/l*1.35,v:holder.v-holder.v/l*1.35})
   if(age>1.1&&now>next&&Math.hypot(holder.u-me.u,holder.v-me.v)<1.6){next=now+1000;if(roll()<.27)return {take:true}}
   return {go:guard}
  }
  if(age<.45&&play?.side===side)return {}
  const end=play?.launch?flightOf(sport,play.launch).at(age+.45):ball
  if(Math.hypot(ball.u-me.u,ball.v-me.v)<.7&&ball.h<(sport==='hoops'?1.8:.6)&&age>.5)return {take:true}
  return {go:inside(sport,end,true)}
 }
}
