import {courts,hoops,sports,tennis,type Sport} from './courts.ts'
import {ballSize,fly,type Flight,type Launch,type Spot} from './flight.ts'

/** West plays from -1, east from 1. A rival of the island has seat `rival`. */
export type Side=-1|1
export const rival=9
/** Points of west and east; in tennis the games won follow. */
export type Score=readonly [number,number,number,number]
export const nil:Score=[0,0,0,0]
/** What the ball does since `at`: it flies from a launch, or somebody has it. */
export type Play={seq:number,at:number,by:number,side:Side,score:Score,launch?:Launch}
export type Verdict={t:number,side:Side,points:number,why:'in'|'out'|'net'|'basket'|'goal'}
const goalOf:Record<Sport,number>={tennis:3,hoops:11,futsal:5}
export const attack=(side:Side)=>-side as Side
const flights=new WeakMap<Launch,Flight>()
export function flightOf(sport:Sport,launch:Launch){
 let f=flights.get(launch)
 if(!f)flights.set(launch,f=fly(sport,launch))
 return f
}

/** How a ball in the air ends, known from the moment it leaves. */
export function judge(sport:Sport,play:Play|undefined):Verdict|undefined{
 if(!play?.launch)return
 const {marks,long}=flightOf(sport,play.launch),{side}=play,other=-side as Side
 if(sport==='tennis'){
  let landed=false
  for(const m of marks){
   if(m.what==='net')return {t:m.t+.35,side:other,points:1,why:'net'}
   if(landed&&m.what==='floor')return {t:m.t,side,points:1,why:'in'}
   if(landed)continue
   if(m.what==='wall')return {t:m.t,side:other,points:1,why:'out'}
   if(m.what!=='floor')continue
   const r=ballSize.tennis
   if(m.u*side>0||Math.abs(m.u)>tennis.long+r||Math.abs(m.v)>tennis.wide+r)return {t:m.t,side:other,points:1,why:'out'}
   landed=true
  }
  return {t:long,side,points:1,why:'in'}
 }
 const m=marks.find(m=>m.what===(sport==='hoops'?'hoop':'goal'))
 if(!m)return
 const scorer=attack(Math.sign(m.u) as Side),{from}=play.launch
 return sport==='futsal'?{t:m.t,side:scorer,points:1,why:'goal'}:
  {t:m.t,side:scorer,points:Math.hypot(Math.abs(from.u-Math.sign(m.u)*hoops.rim),from.v)>hoops.arc?3:2,why:'basket'}
}
export function add(sport:Sport,score:Score,v:Verdict):Score{
 let [a,b,p,q]=score
 if(v.side<0)a+=v.points;else b+=v.points
 // Four points and two ahead take a game; deuce goes on.
 if(sport==='tennis'&&Math.max(a,b)>=4&&Math.abs(a-b)>=2){if(a>b)p++;else q++;a=b=0}
 return [a,b,p,q]
}
export function winner(sport:Sport,s:Score):Side|undefined{
 const [a,b]=sport==='tennis'?[s[2],s[3]]:[s[0],s[1]]
 return a>=goalOf[sport]?-1:b>=goalOf[sport]?1:undefined
}
/** The score as it stands `age` seconds into a play. */
export function scoreNow(sport:Sport,play:Play|undefined,age:number):Score{
 const v=judge(sport,play)
 return !play?nil:v&&age>=v.t?add(sport,play.score,v):play.score
}
/** What the next play starts from: a won match begins anew. */
export function carryOver(sport:Sport,play:Play|undefined,age:number):Score{
 const s=scoreNow(sport,play,age)
 return winner(sport,s)?nil:s
}
/** A breath after a point; a longer one after a match. */
export const pause=(sport:Sport,s:Score)=>winner(sport,s)?3.6:sport==='tennis'?1.3:1.7
/** The point is over and the ball waits: at the server, or on the middle spot. */
export function waiting(sport:Sport,play:Play|undefined,age:number){
 if(!play)return true
 const v=judge(sport,play)
 return sport!=='hoops'&&!!v&&age>=v.t+pause(sport,scoreNow(sport,play,age))||sport==='hoops'&&!!v&&!!winner(sport,scoreNow(sport,play,age))&&age>=v.t+3.6
}
/** Serve changes with every game. */
export const server=(s:Score):Side=>(s[2]+s[3])%2?1:-1
const calls=['0','15','30','40'] as const
export function told(sport:Sport,s:Score):readonly [string,string]{
 if(sport!=='tennis')return [String(s[0]),String(s[1])]
 const [a,b]=s
 if(a>=3&&b>=3)return a===b?['40','40']:a>b?['AD','40']:['40','AD']
 return [calls[Math.min(3,a)]!,calls[Math.min(3,b)]!]
}
/** Of two plays that cross on the way every page keeps the same one. */
export const newer=(a:Play,b:Play|undefined)=>!b||a.seq>b.seq||a.seq===b.seq&&(a.at<b.at||a.at===b.at&&a.by<b.by)

/** Where a player of a side comes on. */
export const startSpot=(sport:Sport,side:Side)=>({u:side*(sport==='tennis'?6.7:sport==='hoops'?2.4:2.6),v:0})
const near=(n:number)=>Math.round(n*1000)/1000
const tidy=(s:Spot):Spot=>({u:near(s.u),v:near(s.v),h:near(s.h)})
/** Rounded as it is sent, so the sender works out the very same flight. */
export const launch=(from:Spot,speed:Spot):Launch=>({from:tidy(from),speed:tidy(speed)})

// One message between two pages: who plays where, and the last play they know.
export type Walk={from:readonly [number,number],to:readonly [number,number],at:number}
export type CourtMail={court:Sport,side:Side|0,play?:Play,foe?:Walk}
export const courtMail=(m:CourtMail)=>({kind:'court',...m})
export function readCourtMail(mail:unknown):CourtMail|undefined{
 if(!mail||typeof mail!=='object')return
 const {kind,court,side,play,foe}=mail as Record<string,unknown>
 const id=sports.find(s=>s===court)
 if(kind!=='court'||!id||side!==0&&side!==1&&side!==-1)return
 const out:CourtMail={court:id,side},c=courts[id]
 const num=(n:unknown,far:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=far
 if(play!==undefined){
  const p=play as Partial<Play>|null
  if(!p||typeof p!=='object'||!Number.isSafeInteger(p.seq)||p.seq!<0||!num(p.at,1e14)||!Number.isInteger(p.by)||p.by!<0||p.by!>rival||p.side!==1&&p.side!==-1)return
  if(!Array.isArray(p.score)||p.score.length!==4||!p.score.every((n:unknown)=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<100))return
  const spot=(s:unknown,far:number,high:number):Spot|undefined=>{const q=s as Spot|null;return q&&typeof q==='object'&&num(q.u,far)&&num(q.v,far)&&num(q.h,high)?{u:q.u,v:q.v,h:q.h}:undefined}
  const next:Play={seq:p.seq!,at:p.at,by:p.by!,side:p.side,score:[p.score[0]!,p.score[1]!,p.score[2]!,p.score[3]!]}
  if(p.launch!==undefined){
   const from=spot(p.launch?.from,c.w,4),speed=spot(p.launch?.speed,30,20)
   if(!from||!speed)return
   next.launch={from,speed}
  }
  out.play=next
 }
 if(foe!==undefined){
  const f=foe as Partial<Walk>|null,pair=(a:unknown):a is [number,number]=>Array.isArray(a)&&a.length===2&&a.every(n=>num(n,c.w))
  if(!f||!pair(f.from)||!pair(f.to)||!num(f.at,1e14))return
  out.foe={from:[f.from[0],f.from[1]],to:[f.to[0],f.to[1]],at:f.at}
 }
 return out
}
/** How far from the middle a player of the island still goes. */
export const field:Record<Sport,readonly [number,number]>={tennis:[9.4,6.6],hoops:[8.7,6.2],futsal:[9.65,6.2]}
