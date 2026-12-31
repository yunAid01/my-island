import {letters} from '../build/save.js'
import type {Settlement} from '../land/settlement.ts'
import {insects} from '../nature/insects.ts'
import {bedLimit,bedSize,bugsFrom,goodsFrom,isBugKind,middle,quarterX,quarterZ,readNumber} from './save.js'
import {ensureHalls,stow} from './market.ts'
import {firstBloom,plants} from './plants.ts'
import {goods} from './goods.ts'
import {greenhouse,type Hall} from './own-rooms.ts'
/** x and z in metres on a quarter-metre grid, `turn` in eighths, `at` in seconds. */
export type Bed={kind:number,x:number,z:number,turn:number,wet:boolean,at:number}
export type Stage=0|1|2|3
export const stageName=['씨앗','새싹','꽃봉오리','활짝'] as const
const word=(n:number,size:number)=>{let out='';for(let i=0;i<size;i++){out=letters[n%64]!+out;n=Math.floor(n/64)}return out}
export const encodeBeds=(list:readonly Bed[])=>list.map(b=>word(b.kind,2)+word(Math.round(b.x*4)+middle,2)+word(Math.round(b.z*4)+middle,2)+word(b.turn,1)+word(b.wet?1:0,1)+word(b.at,6)).join('')
export function decodeBeds(text:string):Bed[]{
 return Array.from({length:text.length/bedSize},(_,i)=>{
  const n=(from:number,size:number)=>readNumber(text,i*bedSize+from,size)
  return {kind:n(0,2),x:(n(2,2)-middle)/4,z:(n(4,2)-middle)/4,turn:n(6,1),wet:n(7,1)===1,at:n(8,6)}
 })
}
export const isPlant=(kind:number)=>kind<goodsFrom
export const nameOf=(kind:number)=>(isPlant(kind)?plants[kind]:isBugKind(kind)?insects[kind-bugsFrom]:goods[kind-goodsFrom])?.name??''
/** The glass stand an insect lives on, whatever its size. */
const stand={girth:.46}
const thing=(kind:number)=>isPlant(kind)?plants[kind]!:goods[kind-goodsFrom]??stand
const flat=(kind:number)=>!!goods[kind-goodsFrom]?.flat
export const seconds=(now:number)=>Math.floor(now/1000)
/** Seconds left until it blooms. */
export const timeLeft=(b:Bed,now:number)=>isPlant(b.kind)?Math.max(0,Math.min(plants[b.kind]!.minutes*60,b.at+plants[b.kind]!.minutes*60-seconds(now))):0
export function stageOf(b:Bed,now:number):Stage{
 if(!isPlant(b.kind))return 3
 const done=1-timeLeft(b,now)/(plants[b.kind]!.minutes*60)
 return done>=1?3:done>=.55?2:done>=.12?1:0
}
/** Where a thing lands when set down by somebody standing at x, z. */
export function ahead(x:number,z:number,yaw:number,kind:number){
 // Far enough to show past the head of whoever carries it.
 const far=1.45+thing(kind).girth,turn=((Math.round(yaw/(Math.PI/4))+4)%8+8)%8
 return {x:Math.round((x+far*Math.sin(yaw))*4)/4,z:Math.round((z+far*Math.cos(yaw))*4)/4,turn}
}
export type Refusal='wall'|'door'|'near'|'full'
export const refusals:Record<Refusal,string>={wall:'벽에서 조금만 떨어져 줘.',door:'드나드는 길은 비워 두자.',near:'다른 것과 너무 가까워.',full:'꽉 찼어. 80개까지 놓을 수 있어.'}
type Spot=Pick<Bed,'kind'|'x'|'z'|'turn'>
const gate=(kind:number)=>!!goods[kind-goodsFrom]?.gate
/** An arch stands, and stops you, at its two posts only. */
export const postAt=.64
const atPost=(b:Spot,x:number,z:number,r:number)=>{const a=b.turn*Math.PI/4;return [-1,1].some(s=>Math.hypot(b.x+s*postAt*Math.cos(a)-x,b.z-s*postAt*Math.sin(a)-z)<r)}
function close(a:Spot,b:Spot){
 const r=thing(a.kind).girth,s=thing(b.kind).girth,far=Math.hypot(a.x-b.x,a.z-b.z)
 if(flat(a.kind)&&flat(b.kind))return far<.6
 if(flat(a.kind)||flat(b.kind)){
  const [stone,other]=flat(a.kind)?[a,b]:[b,a]
  return gate(other.kind)?atPost(other,stone.x,stone.z,.34):far<.45*(r+s)+.12
 }
 return far<r+s-.02
}
export function refuse(list:readonly Bed[],kind:number,x:number,z:number,skip=-1,turn=0):Refusal|undefined{
 const r=thing(kind).girth
 if(list.length>=bedLimit&&skip<0)return 'full'
 if(Math.abs(x)*4>quarterX||Math.abs(z)*4>quarterZ||Math.abs(x)+r>greenhouse.x-.2||z-r<-greenhouse.z+.2||z+r>greenhouse.z-.2)return 'wall'
 // The way in, and the ground in front of the notebook.
 if(Math.abs(x)<1.2+r&&z>greenhouse.z-3-r)return 'door'
 if(greenhouse.stands.some(s=>Math.abs(x-s.x)<s.w+.7+r&&Math.abs(z-s.z)<s.d+1.1+r))return 'door'
 if(list.some((b,i)=>i!==skip&&close({kind,x,z,turn},b)))return 'near'
}
export const bedsOf=(s:Settlement,hall:Hall)=>decodeBeds(ensureHalls(s)[hall])
export function setDown(s:Settlement,hall:Hall,kind:number,x:number,z:number,turn:number,now:number):Refusal|'none'|undefined{
 const list=bedsOf(s,hall),no=refuse(list,kind,x,z,-1,turn)
 if(no)return no
 if(isBugKind(kind)&&hall!=='bugs'||!stow(s,kind,-1))return 'none'
 ensureHalls(s)[hall]=encodeBeds([...list,{kind,x,z,turn,wet:false,at:seconds(now)}])
}
/** Moving keeps the plant and how far it has grown. */
export function shift(s:Settlement,hall:Hall,i:number,x:number,z:number,turn:number):Refusal|undefined{
 const list=bedsOf(s,hall),bed=list[i]
 if(!bed)return 'near'
 const no=refuse(list,bed.kind,x,z,i,turn)
 if(no)return no
 list[i]={...bed,x,z,turn};ensureHalls(s)[hall]=encodeBeds(list)
}
/** Back into the bag, a plant as the seed it came from. */
export function lift(s:Settlement,hall:Hall,i:number){
 const list=bedsOf(s,hall),[bed]=list.splice(i,1)
 if(!bed)return false
 ensureHalls(s)[hall]=encodeBeds(list);stow(s,bed.kind,1)
 return true
}
/** Once for each plant: a third of the waiting is over at once. */
export function water(s:Settlement,hall:Hall,i:number,now:number){
 const list=bedsOf(s,hall),bed=list[i]
 if(!bed||bed.wet||stageOf(bed,now)===3)return false
 list[i]={...bed,wet:true,at:Math.max(0,bed.at-Math.ceil(timeLeft(bed,now)/3))};ensureHalls(s)[hall]=encodeBeds(list)
 return true
}
/** Plants that bloomed for the first time, now written in the guide, and the miles for them. */
export function newBlooms(s:Settlement,now:number){
 const b=ensureHalls(s),fresh=[...new Set([...decodeBeds(b.garden),...decodeBeds(b.bugs)].filter(d=>isPlant(d.kind)&&!b.seen.includes(d.kind)&&stageOf(d,now)===3).map(d=>d.kind))]
 b.seen.push(...fresh)
 return {kinds:fresh,miles:fresh.reduce((sum,k)=>sum+firstBloom[plants[k]!.rarity],0)}
}
export const blocks=(list:readonly Bed[],x:number,z:number)=>list.some(b=>{
 if(flat(b.kind))return false
 if(gate(b.kind))return atPost(b,x,z,.34)
 return Math.hypot(b.x-x,b.z-z)<thing(b.kind).girth*.62+.24
})
export function nearestBed(list:readonly Bed[],x:number,z:number){
 let best=-1,least=1.35
 list.forEach((b,i)=>{const far=Math.hypot(b.x-x,b.z-z)-(flat(b.kind)?-.75:thing(b.kind).girth*.6);if(far<least){least=far;best=i}})
 return best
}
export function waiting(seconds:number){
 const m=Math.ceil(seconds/60)
 return m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분'
}
