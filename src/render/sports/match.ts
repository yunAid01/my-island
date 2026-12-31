import {courts,hoops,local,sports,tennis,type Court,type Sport} from '../../world/sports/courts.ts'
import {ballSize,type Spot} from '../../world/sports/flight.ts'
import {attack,carryOver,courtMail,flightOf,judge,newer,readCourtMail,rival,scoreNow,server,startSpot,waiting,winner,type Play,type Side,type Walk} from '../../world/sports/rules.ts'
import {aimed,cleanness,kick,racketHigh,racketReach,serve,serveLine,shoot,stroke,sweep} from '../../world/sports/shots.ts'
import {rivalMind,walkAt,type Plan} from '../../world/sports/rival.ts'
import type {Doing} from './players.ts'

type Point={u:number,v:number}
export type Link={visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void}
export type Room={
 live:Link|null|undefined,me:()=>number,roles:()=>readonly number[],now:()=>number,
 /** Where somebody stands, or nothing when they are not on the island. */
 where:(role:number)=>{x:number,z:number,yaw:number}|undefined,notice:(text:string)=>void
}
const quiet=6000,beat=1500
const table=()=>({play:undefined as Play|undefined,foe:undefined as Walk|undefined,mind:rivalMind(),thought:0,told:'',doing:new Map<number,Doing>()})
/** The state of the three courts and this page's own part in them. The drawing
 * reads it; nothing here touches the scene. */
export function courtMatches(room:Room){
 const tables=Object.fromEntries(sports.map(s=>[s,table()])) as Record<Sport,ReturnType<typeof table>>
 const guests=new Map<number,{court:Sport,side:Side,at:number}>()
 let mine:{court:Sport,side:Side}|undefined,sent=0,lean={u:0,v:0},charge:number|undefined,swung=-Infinity,asked=-Infinity
 const {now}=room
 room.live?.visits((from,mail)=>{
  const m=readCourtMail(mail)
  if(!m||from===room.me())return
  if(m.side)guests.set(from,{court:m.court,side:m.side,at:now()});else guests.delete(from)
  const seat=tables[m.court]
  // A clock that runs ahead must not put a ball into the future for long.
  if(m.play&&newer(m.play,seat.play)&&(m.play.by===from||m.play.by===rival||!seat.play)&&m.play.at<now()+4000)take(m.court,m.play)
  if(m.foe)seat.foe=m.foe
 })
 const age=(p:Play|undefined)=>p?Math.max(0,(now()-p.at)/1000):0
 function take(court:Sport,play:Play){
  const seat=tables[court],was=seat.play;seat.play=play
  if(play.by===room.me()&&play.launch)return
  const move=!play.launch?was?.launch||was?.by===play.by?'':'grab':court==='tennis'?waiting(court,was,was?(play.at-was.at)/1000:0)?'serve':'stroke':court==='hoops'?'shoot':'kick'
  if(move)seat.doing.set(play.by,{move,at:play.at})
 }
 const players=(court:Sport)=>{
  const list=[...guests].filter(([role,g])=>g.court===court&&now()-g.at<quiet&&room.where(role)).map(([role,g])=>({role,side:g.side}))
  if(mine?.court===court)list.push({role:room.me(),side:mine.side})
  return list.sort((a,b)=>a.role-b.role)
 }
 /** The side the islander fills: across from whoever plays without an opponent. */
 function rivalSide(court:Sport):Side|undefined{
  const sides=new Set(players(court).map(p=>p.side))
  return sides.size===1?-[...sides][0]! as Side:undefined
 }
 function tell(play?:Play){
  if(!mine)return
  const {court,side}=mine,seat=tables[court],mail=courtMail({court,side,play:play??seat.play,foe:rivalSide(court)&&host(court)?seat.foe:undefined})
  sent=now();for(const to of room.roles())if(to!==room.me())room.live?.visit(to,mail)
 }
 const host=(court:Sport)=>players(court)[0]?.role===room.me()
 function put(play:Omit<Play,'seq'|'at'|'score'>){
  const {court}=mine!,seat=tables[court],next:Play={seq:(seat.play?.seq??0)+1,at:Math.round(now()),score:carryOver(court,seat.play,age(seat.play)),...play}
  take(court,next);tell(next)
 }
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
  const p=spot(has.by,c)??{u:0,v:0},yaw=has.by===rival?rivalYaw(court):facing(has.by,c),s=Math.sin(yaw),k=Math.cos(yaw)
  if(court==='futsal'){const f=.5+.05*Math.sin(t*9);return {u:p.u+s*f,v:p.v+k*f,h:r,spin:(p.u+p.v)/r}}
  if(has.by===room.me()&&charge!==undefined){const up=Math.min(1,(now()-charge)/1000/sweep/.6);return {u:p.u+s*.3,v:p.v+k*.3,h:1.3+1.05*up,spin:0}}
  return {u:p.u+s*.5-k*.36,v:p.v+k*.5+s*.36,h:r+.72*Math.abs(Math.cos(t*5.5)),spin:t*5}
 }
 function rivalYaw(court:Sport){
  const w=tables[court].foe,side=rivalSide(court)??1
  if(!w||Math.hypot(w.to[0]-w.from[0],w.to[1]-w.from[1])<.05)return attack(side)*Math.PI/2
  return Math.atan2(w.to[0]-w.from[0],w.to[1]-w.from[1])
 }
 function join(court:Sport,x:number,z:number){
  const seat=tables[court],all=players(court),west=all.filter(p=>p.side<0).length,east=all.length-west,p=local(courts[court],{x,z})
  if(!all.length){seat.play=undefined;seat.foe=undefined;seat.doing.clear();seat.mind=rivalMind()}
  const side:Side=west===east?p.u>0&&all.length?1:-1:west<east?-1:1
  mine={court,side};charge=undefined;seat.told='';tell()
  return side
 }
 function leave(){
  if(!mine)return
  const court=mine.court;mine=undefined;charge=undefined
  for(const to of room.roles())if(to!==room.me())room.live?.visit(to,courtMail({court,side:0}))
  // Alone no longer: with nobody left the court is swept clean.
  if(!players(court).length)Object.assign(tables[court],table())
 }
 function down(){
  if(!mine)return
  const {court,side}=mine,seat=tables[court],c=courts[court],p=spot(room.me(),c),a=age(seat.play),n=now()
  if(!p||n-swung<330||charge!==undefined)return
  if(court==='tennis'){
   const ready=waiting(court,seat.play,a),first=ready&&server(carryOver(court,seat.play,a))===side
   swung=n;seat.doing.set(room.me(),{move:first?'serve':'stroke',at:n})
   if(first)put({by:room.me(),side,launch:serve(side,Math.max(-3.3,Math.min(3.3,p.v)),lean)})
   return
  }
  const has=holder(court)
  if(has?.by===room.me()){charge=n;return}
  swung=n+350;seat.doing.set(room.me(),{move:court==='hoops'?'grab':'kick',at:n})
  const q=has&&spot(has.by,c)
  if(!has||has.side===side||!q)return
  if(Math.hypot(q.u-p.u,q.v-p.v)<1.5&&a>.5&&Math.random()<.6)put({by:room.me(),side})
 }
 function up(){
  if(!mine||charge===undefined)return
  const {court,side}=mine,held=(now()-charge)/1000,p=spot(room.me(),courts[court]);charge=undefined
  if(!p||holder(court)?.by!==room.me())return
  const others=[...players(court).filter(o=>o.side!==side).map(o=>spot(o.role,courts[court])),rivalSide(court)?spot(rival,courts[court]):undefined]
  const crowd=others.some(o=>o&&Math.hypot(o.u-p.u,o.v-p.v)<1.25)?1:0,yaw=facing(room.me(),courts[court])
  swung=now();tables[court].doing.set(room.me(),{move:court==='hoops'?'shoot':'kick',at:now()})
  put({by:room.me(),side,launch:court==='hoops'?shoot(p,side,Math.min(1,held/sweep),crowd,Math.random()*2-1):kick({u:p.u+Math.sin(yaw)*.5,v:p.v+Math.cos(yaw)*.5},aimed(p,yaw,side),held/.7)})
 }
 // What this page's player does without a key: meets the ball, picks it up.
 function own(){
  const {court,side}=mine!,seat=tables[court],p=spot(room.me(),courts[court]),a=age(seat.play)
  if(!p)return
  const ball=ballAt(court,0),gap=Math.hypot(ball.u-p.u,ball.v-p.v)
  if(court==='tennis'){
   const {play}=seat,v=judge(court,play)
   if(now()-swung>210||!play?.launch||play.side===side||!v||a>=v.t||a<.12)return
   if(ball.u*side<.12||gap>racketReach||ball.h>racketHigh)return
   const clean=cleanness(gap,ball.h);swung=now()-215
   put({by:room.me(),side,launch:stroke({u:ball.u,v:ball.v,h:Math.max(.3,ball.h)},side,lean,clean,Math.random()*2-1)})
   return
  }
  if(charge!==undefined&&(holder(court)?.by!==room.me()))charge=undefined
  if(charge!==undefined&&now()-charge>sweep*1000*(court==='hoops'?1:1.6)){up();return}
  if(holder(court)||winner(court,scoreNow(court,seat.play,a))&&!waiting(court,seat.play,a))return
  if(waiting(court,seat.play,a)?gap<.8:gap<.82&&ball.h<(court==='hoops'?2.05:.7)&&a>(seat.play!.by===room.me()?.55:.12)&&!(court==='futsal'&&(judge(court,seat.play)?.t??99)<=a))put({by:room.me(),side})
 }
 function think(court:Sport,side:Side){
  const seat=tables[court],n=now(),c=courts[court]
  if(!seat.foe){const s=startSpot(court,side);seat.foe={from:[s.u,s.v],to:[s.u,s.v],at:n}}
  if(n-seat.thought<70)return
  seat.thought=n
  const me=walkAt(court,seat.foe,n),has=holder(court),ball=ballAt(court,0),over=!waiting(court,seat.play,age(seat.play))&&!!winner(court,scoreNow(court,seat.play,age(seat.play)))
  const plan:Plan=over?{}:seat.mind({sport:court,side,play:seat.play,now:n,me,mine:has?.by===rival,holder:has&&has.by!==rival?spot(has.by,c):undefined,ball,others:players(court).flatMap(p=>spot(p.role,c)??[]),roll:Math.random})
  if(plan.go&&Math.hypot(plan.go.u-seat.foe.to[0],plan.go.v-seat.foe.to[1])>.2){
   const r=(x:number)=>Math.round(x*100)/100
   seat.foe={from:[r(me.u),r(me.v)],to:[r(plan.go.u),r(plan.go.v)],at:Math.round(n)}
   if(n-sent>260)tell()
  }
  if(plan.launch)put({by:rival,side,launch:plan.launch})
  else if(plan.take&&!(court==='futsal'&&!has&&(judge(court,seat.play)?.t??99)<=age(seat.play)))put({by:rival,side})
 }
 return {
  join,leave,down,up,ballAt,holder,players,rivalSide,rivalYaw,spot,age,
  mine:()=>mine,charge:()=>charge===undefined?undefined:Math.min(1,(now()-charge)/1000/(mine?.court==='futsal'?.7:sweep)),
  table:(court:Sport)=>tables[court],lean(u:number,v:number){lean={u,v}},
  /** Once a frame, after everybody has moved. */
  tick(){
   if(!mine){for(const s of sports)if(tables[s].play&&!players(s).length)Object.assign(tables[s],table());return}
   const {court}=mine,foe=rivalSide(court)
   own()
   if(foe&&host(court))think(court,foe)
   else if(!foe)tables[court].foe=undefined
   if(now()-sent>beat)tell()
   // Say how a point ended, once, on the page that plays.
   const {play}=tables[court],v=judge(court,play),key=play&&v&&age(play)>=v.t?play.seq+'':''
   if(key&&key!==tables[court].told){
    const seat=tables[court],s=scoreNow(court,play,age(play)),won=winner(court,s),good=(won??v!.side)===mine.side;seat.told=key
    for(const p of [...players(court),...foe?[{role:rival,side:foe}]:[]])if(p.side===(won??v!.side))seat.doing.set(p.role,{move:'joy',at:now()})
    if(asked!==play!.seq)room.notice(won?(good?'이겼다! 정말 멋진 경기였어.':'아쉽게 졌어. 한 판 더 하자!'):v!.why==='out'?'아웃!':v!.why==='net'?'네트에 걸렸어!':v!.why==='goal'?(good?'골!':'골을 내줬어.'):v!.why==='basket'?(v!.points===3?'3점 슛!':good?'골인!':'상대가 넣었어.'):good?'득점!':'한 점 내줬어.')
    asked=play!.seq
   }
  }
 }
}
export type Matches=ReturnType<typeof courtMatches>
export const goalSpot=(court:Sport,side:Side)=>({u:attack(side)*(court==='hoops'?hoops.rim:court==='tennis'?tennis.long:8.25),v:0})
