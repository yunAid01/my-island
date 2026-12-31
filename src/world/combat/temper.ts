import type {Style} from '../monsters/roster.ts'
import {manners,onceMore,temperRules,type Manner} from './manners.ts'
export {temperRules}
export type Point={x:number,z:number}
/** `from` is where this attack began and `spot` where it comes down; a second leap starts from the first. */
export type Temper={phase:'calm'|'tell'|'pounce'|'rest',at:number,aim:Point,grit:boolean,bitten:boolean,style:Style,stout:boolean,girth:number,
 landed:boolean,again:boolean,round:number,from?:Point,spot?:Point}
export const newTemper=(t=0,{style='pounce',stout=false,girth=0}:Partial<Pick<Temper,'style'|'stout'|'girth'>>={}):Temper=>
 ({phase:'calm',at:t,aim:{x:0,z:0},grit:false,bitten:false,style,stout,girth,landed:false,again:false,round:0})
export const mannerOf=(m:Temper):Manner=>m.again?onceMore:manners[m.style]
/** Being struck breaks the first attack it was drawing up, but not the one after. Large ones never flinch. */
export function startle(m:Temper,t:number){
 if(m.phase==='tell'&&!m.grit&&!m.stout&&!m.again){m.phase='rest';m.at=t;m.grit=true;m.bitten=true;m.landed=false}
 else if(m.phase==='calm')m.at=Math.max(m.at,t-mannerOf(m).wait+.4)
}
const between=(a:Point,b:Point,k:number)=>({x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k})
/** Where the attack comes down: in front of the mark, or at the end of the run, which stops at whom it hits. */
export function landing(m:Temper,start:Point):Point{
 const r=mannerOf(m),far=Math.hypot(m.aim.x-start.x,m.aim.z-start.z)
 return m.style==='charge'?m.aim:between(start,m.aim,Math.min(r.leap,Math.max(0,far-.55-m.girth))/Math.max(.01,far))
}
/** What it aims at: the hunter, the ground it stands on, or a line that runs on behind the hunter. */
function sight(m:Temper,start:Point,you:Point,clear?:(x:number,z:number)=>boolean){
 if(m.style==='slam'){m.aim={...start};return}
 if(m.style!=='charge'){m.aim={x:you.x,z:you.z};return}
 const far=Math.hypot(you.x-start.x,you.z-start.z)||1,long=Math.min(mannerOf(m).leap,Math.max(4.5,far+2.6)),dx=(you.x-start.x)/far,dz=(you.z-start.z)/far
 let run=long
 if(clear)for(run=.6;run<long&&clear(start.x+dx*(run+.6),start.z+dz*(run+.6));)run+=.6
 run=Math.min(run,long);m.aim={x:start.x+dx*run,z:start.z+dz*run}
}
/** `eager` says that the fighter is a fair target now and that not too many others are at it. */
export function prowl(m:Temper,t:number,here:Point,you:Point|undefined,eager:boolean,clear?:(x:number,z:number)=>boolean):'tell'|'bite'|undefined{
 const r=mannerOf(m),age=t-m.at,start=m.from??here,far=you?Math.hypot(you.x-start.x,you.z-start.z):Infinity,go=(phase:Temper['phase'])=>{m.phase=phase;m.at=t}
 if(age<0)m.at=t
 if(m.phase==='calm'){
  if(!eager||far>r.notice+m.girth)m.at=Math.max(m.at,t-r.wait*.5)
  else if(age>=r.wait){go('tell');m.round++;m.bitten=m.landed=false;sight(m,start,you!,clear);return 'tell'}
 }else if(m.phase==='tell'){
  if(you&&age<r.lock)sight(m,start,you,clear)
  if(!you||far>r.notice+m.girth+2.5&&age<r.lock)go('rest')
  else if(age>=r.tell){m.from={...start};m.spot=landing(m,start);m.landed=true;go('pounce')}
 }else if(m.phase==='pounce'){
  if(!m.bitten&&m.style==='charge'){
   const p=between(m.from!,m.spot!,dash(age/r.bite))
   if(you&&Math.hypot(you.x-p.x,you.z-p.z)<=r.wide+m.girth){m.bitten=true;m.grit=false;m.spot=p;go('rest');return 'bite'}
  }else if(!m.bitten&&age>=r.bite){m.bitten=true;m.grit=false;return 'bite'}
  if(age>=r.pounce){
   if(m.style==='twice'&&!m.again&&you&&Math.hypot(you.x-m.spot!.x,you.z-m.spot!.z)<r.notice+1.5){m.again=true;m.from=m.spot;m.bitten=false;m.round++;go('tell');sight(m,m.from!,you);return 'tell'}
   go('rest')
  }
 }else if(age>=r.rest){m.from=m.spot=undefined;m.again=m.landed=false;go('calm')}
}
const ease=(v:number)=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u)}
const dash=(v:number)=>{const u=Math.min(1,Math.max(0,v));return u<.2?u*u*2.8:.112+(u-.2)*1.11}
export type Prowl={out:number,up:number,squash:number,tip:number,shiver:number,low:number}
const idle:Readonly<Prowl>={out:0,up:0,squash:0,tip:0,shiver:0,low:0}
/** Where the body is: `out` runs from its start (0) to the landing (1), `up` is a hop in metres,
 *  and `low` how far one that flies comes down to reach somebody on the ground. */
export function prowlPose(m:Temper,t:number):Prowl{
 const age=t-m.at,r=mannerOf(m),{style}=m
 if(m.phase==='tell'){
  const u=ease(age/.3),shiver=age>r.lock?Math.sin(age*70)*.03:0
  if(style==='slam'){const rise=ease((age-r.tell+.34)/.34);return {out:0,up:1.25*rise,squash:.3*u*(1-rise)-.14*rise,tip:-.12*rise,shiver:shiver*(1-rise),low:0}}
  if(style==='spit')return {out:0,up:0,squash:-.2*ease(age/r.tell),tip:-.34*u,shiver:shiver*.6,low:0}
  if(style==='charge')return {out:-.09*u,up:.07*Math.abs(Math.sin(age*13))*u,squash:.15*u,tip:.16*u,shiver,low:.8*u}
  return {out:m.again?0:-.1*u,up:0,squash:(m.again?.28:.2)*u,tip:-.2*u,shiver,low:m.again?1:0}
 }
 if(m.phase==='pounce'){
  const u=Math.min(1,age/r.bite)
  if(style==='slam')return {out:0,up:1.25*(1-u*u),squash:u<1?-.2:.38,tip:0,shiver:0,low:u}
  if(style==='spit'){const k=Math.exp(-age*7);return {out:0,up:.12*k,squash:.22*k,tip:.5*k,shiver:0,low:0}}
  if(style==='charge')return {out:-.09+1.09*dash(u),up:.13*Math.abs(Math.sin(u*Math.PI*3)),squash:-.1,tip:.3*Math.sin(Math.PI*u),shiver:0,low:1}
  const rise=m.again?1:u
  return {out:(m.again?0:-.1)+(m.again?1:1.1)*ease(u),up:.75*Math.sin(Math.PI*u),squash:u<1?-.18:.22,tip:.45*Math.sin(Math.PI*Math.min(1,u*.8)),shiver:0,low:rise}
 }
 if(m.phase==='rest'&&m.landed&&age<r.back){
  const u=ease(age/r.back)
  if(style==='slam'){const w=Math.cos(age*18);return {...idle,squash:.38*(1-u)*(w>0?w:w*.3),low:1-u}}
  if(style==='spit')return idle
  return {out:1-u,up:style==='charge'?.1*Math.abs(Math.sin(u*Math.PI*4)):.3*Math.sin(Math.PI*u),squash:.16*(1-u),tip:0,shiver:0,low:1-u}
 }
 return idle
}
/** Where that puts it on the ground, while its own round goes on at `here`. */
export function stands(m:Temper,here:Point,out:number):Point{
 if(m.phase==='rest')return m.spot?between(here,m.spot,out):here
 const start=m.from??here
 return between(start,m.phase==='pounce'?m.spot!:landing(m,start),out)
}
/** Whether somebody standing at `you` is caught when it lands. A run looks for that all along its way. */
export const caught=(m:Temper,you:Point,girth=m.girth)=>m.style==='charge'||Math.hypot(you.x-m.aim.x,you.z-m.aim.z)<=mannerOf(m).wide+girth
