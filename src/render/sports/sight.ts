import {courts,local,type Court,type Sport} from '../../world/sports/courts.ts'
import {ballSize,type Spot} from '../../world/sports/flight.ts'
import {attack,carryOver,flightOf,rival,server,waiting,type Play,type Side,type Walk} from '../../world/sports/rules.ts'
import {serveLine,sweep} from '../../world/sports/shots.ts'
import {walkAt} from '../../world/sports/rival.ts'
import type {Room} from './table.ts'

type Point={u:number,v:number}
export type Seat={play:Play|undefined,foe:Walk|undefined}
type Who={players:(court:Sport)=>{role:number,side:Side}[],rivalSide:(court:Sport)=>Side|undefined,charge:()=>number|undefined}
/** Where everybody and the ball are at this moment, in court metres. */
export function courtSight(room:Room,tables:Record<Sport,Seat>,{players,rivalSide,charge}:Who){
 const {now}=room
 const age=(p:Play|undefined)=>p?Math.max(0,(now()-p.at)/1000):0
 const spot=(role:number,c:Court):Point|undefined=>{
  if(role===rival){const w=tables[c.id].foe;return w&&walkAt(c.id,w,now())}
  const p=room.where(role);return p&&local(c,p)
 }
 /** Which way somebody looks, in the frame of the court. */
 const facing=(role:number,c:Court)=>(room.where(role)?.yaw??0)-c.turn
 /** Who has the ball in hand or at the foot right now. */
 function holder(court:Sport){
  const {play}=tables[court]
  if(court==='tennis'||!play||play.launch||waiting(court,play,age(play)))return
  // The islander has gone, or the friend has left with it: the ball lies free.
  if(play.by===rival?!rivalSide(court):!players(court).some(p=>p.role===play.by))return
  return play
 }
 function ballAt(court:Sport,t:number):Spot&{spin:number}{
  const {play}=tables[court],c=courts[court],r=ballSize[court],a=age(play)
  if(waiting(court,play,a)){
   if(court!=='tennis')return {u:0,v:0,h:r,spin:0}
   const side=server(carryOver(court,play,a)),who=players(court).find(p=>p.side===side)?.role??rival,p=spot(who,c)??{u:side*serveLine,v:0}
   return {u:p.u-side*.3,v:p.v+side*-.42,h:.95+.07*Math.abs(Math.sin(t*4)),spin:0}
  }
  const has=holder(court)
  if(!has){
   if(play?.launch)return flightOf(court,play.launch).at(a)
   const p=play&&spot(play.by,c);return p?{...p,h:r,spin:0}:{u:0,v:0,h:r,spin:0}
  }
  const held=charge(),p=spot(has.by,c)??{u:0,v:0},yaw=has.by===rival?rivalYaw(court):facing(has.by,c),s=Math.sin(yaw),k=Math.cos(yaw)
  if(court==='futsal'){const f=.5+.05*Math.sin(t*9);return {u:p.u+s*f,v:p.v+k*f,h:r,spin:(p.u+p.v)/r}}
  if(has.by===room.me()&&held!==undefined){const up=Math.min(1,(now()-held)/1000/sweep/.6);return {u:p.u+s*.3,v:p.v+k*.3,h:1.3+1.05*up,spin:0}}
  return {u:p.u+s*.5-k*.36,v:p.v+k*.5+s*.36,h:r+.72*Math.abs(Math.cos(t*5.5)),spin:t*5}
 }
 function rivalYaw(court:Sport){
  const w=tables[court].foe,side=rivalSide(court)??1
  if(!w||Math.hypot(w.to[0]-w.from[0],w.to[1]-w.from[1])<.05)return attack(side)*Math.PI/2
  return Math.atan2(w.to[0]-w.from[0],w.to[1]-w.from[1])
 }
 return {age,spot,facing,holder,ballAt,rivalYaw}
}
