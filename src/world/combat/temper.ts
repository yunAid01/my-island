type Point={x:number,z:number}
/** How a wild monster fights back. Every blow is told well ahead: it draws back over
 *  a mark on the ground, the mark stops following, and only then does it pounce. */
export const temperRules={notice:4.2,wait:1.3,tell:1.15,lock:.5,pounce:.3,bite:.21,rest:1.7,back:.55,wide:1.05,leap:4.4} as const
export type Temper={phase:'calm'|'tell'|'pounce'|'rest',at:number,aim:Point,grit:boolean,bitten:boolean}
export const newTemper=(t=0):Temper=>({phase:'calm',at:t,aim:{x:0,z:0},grit:false,bitten:false})
/** Being struck breaks the first pounce it was drawing up, but not the one after. */
export function startle(m:Temper,t:number){
 if(m.phase==='tell'&&!m.grit){m.phase='rest';m.at=t;m.grit=true;m.bitten=true}
 else if(m.phase==='calm')m.at=Math.max(m.at,t-temperRules.wait+.5)
}
/** `eager` says that the fighter is a fair target now and that nobody else is pouncing. */
export function prowl(m:Temper,t:number,here:Point,you:Point|undefined,eager:boolean):'tell'|'bite'|undefined{
 const age=t-m.at,far=you?Math.hypot(you.x-here.x,you.z-here.z):Infinity,go=(phase:Temper['phase'])=>{m.phase=phase;m.at=t}
 if(age<0)m.at=t
 if(m.phase==='calm'){
  if(!eager||far>temperRules.notice)m.at=Math.max(m.at,t-temperRules.wait*.5)
  else if(age>=temperRules.wait){go('tell');m.aim={x:you!.x,z:you!.z};m.bitten=false;return 'tell'}
 }else if(m.phase==='tell'){
  if(you&&age<temperRules.lock)m.aim={x:you.x,z:you.z}
  if(!you||far>temperRules.notice+2.5&&age<temperRules.lock)go('rest')
  else if(age>=temperRules.tell)go('pounce')
 }else if(m.phase==='pounce'){
  if(!m.bitten&&age>=temperRules.bite){m.bitten=true;m.grit=false;return 'bite'}
  if(age>=temperRules.pounce)go('rest')
 }else if(age>=temperRules.rest)go('calm')
}
const ease=(v:number)=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u)}
/** Where the body is: `out` runs from its own place (0) to the mark (1), `up` is a hop in metres. */
export function prowlPose(m:Temper,t:number){
 const age=t-m.at
 if(m.phase==='tell'){const u=ease(age/.3),shiver=age>temperRules.lock?Math.sin(age*70)*.03:0;return {out:-.1*u,up:0,squash:.2*u,tip:-.2*u,shiver}}
 if(m.phase==='pounce'){const u=Math.min(1,age/temperRules.bite);return {out:-.1+1.1*u*u*(3-2*u),up:.75*Math.sin(Math.PI*u),squash:u<1?-.18:.22,tip:.45*Math.sin(Math.PI*Math.min(1,u*.8)),shiver:0}}
 if(m.phase==='rest'&&!m.bitten||m.phase==='rest'&&age<temperRules.back&&!m.grit){const u=ease(age/temperRules.back);return {out:1-u,up:.3*Math.sin(Math.PI*u),squash:.16*(1-u),tip:0,shiver:0}}
 return {out:0,up:0,squash:0,tip:0,shiver:0}
}
/** Whether somebody standing at `you` is caught when it lands on its mark. */
export const caught=(m:Temper,you:Point,girth=0)=>Math.hypot(you.x-m.aim.x,you.z-m.aim.z)<=temperRules.wide+girth
