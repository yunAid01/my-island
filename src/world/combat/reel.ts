import {hitStop} from './beat.ts'
import {fallAt,fallTimes,type Fall} from './falls.ts'
/** What a blow does to whoever it lands on. `back` and `side` are metres away from
 *  the fighter and to the fighter's left; angles tip the body the same way. */
export type Reel={back:number,side:number,up:number,tip:number,lean:number,spin:number,wide:number,tall:number,size:number}
export type Blow={shove:number,lift:number,push:number,weight:number,fatal:boolean,fall?:Fall}
export const still:Readonly<Reel>={back:0,side:0,up:0,tip:0,lean:0,spin:0,wide:1,tall:1,size:1}
/** Seconds from the bite until the target stands, or is gone. */
export const reelLength=.95,fallLength=fallTimes.flung
export const fallTime=(b:Pick<Blow,'fall'>)=>fallTimes[b.fall??'flung']
const ease=(v:number,a:number,b:number)=>{const u=Math.min(1,Math.max(0,(v-a)/(b-a)));return u*u*(3-2*u)}
/** `age` counts from the bite. First everything holds its breath with the body
 *  pressed in, then it is knocked away, wobbles and finds its feet again. */
export function reelAt(age:number,{shove,lift,push,weight,fatal,fall='flung'}:Blow):Reel{
 if(age<0||age>=(fatal?fallTimes[fall]+hitStop:reelLength))return fatal&&age>0?{...still,size:0}:still
 const light=1/Math.max(1,weight),press=lift<-.3?.34:.22
 if(age<hitStop){
  const shiver=Math.sin(age*230)*.035
  return {...still,back:.06*light,side:shiver,tip:.1*light,wide:1+press*light,tall:1-press*light}
 }
 if(fatal&&fall!=='flung')return fallAt(fall,age-hitStop,push,.6+.4*light)
 const a=age-hitStop,go=1-(1-Math.min(1,a/.17))**3,ring=Math.exp(-6.5*a)
 if(fatal){
  const u=a/fallLength
  return {back:1.35*go*(.6+.4*light)+.3*u,side:.9*shove*go,up:(1.1+.5*Math.max(0,lift))*4*u*(1-u)*.62,tip:1.9*go*Math.sign(1-lift*1.5||1),lean:-1.2*shove*go,
   spin:(4+3*Math.abs(shove))*u*(shove<0?-1:1),wide:1+.12*ring,tall:1-.12*ring,size:1-ease(a,.27,fallLength)}
 }
 const home=ease(a,.24,.74),stay=1-home,wobble=Math.exp(-3.6*a)*Math.sin(a*19)
 return {back:push*light*go*stay,side:.5*shove*light*go*stay,up:Math.max(0,.24+.75*lift)*light*Math.sin(Math.PI*Math.min(1,a/.3)),
  tip:(.52*light*Math.exp(-5*a)+.13*wobble)*Math.sign(push),lean:-(.5*shove*light*Math.exp(-5*a)+.2*light*wobble),spin:.5*shove*light*Math.exp(-4*a),
  wide:1+.17*Math.cos(a*25)*ring*light,tall:1-.2*Math.cos(a*25)*ring*light,size:1}
}
