import * as T from 'three'
import {fancyStyles} from './fancy-styles.ts'

// How each island swings: a pose of the whole body for any moment of the hold,
// and the shape of the last leap. Every slam lands at the same shared moment.
/** `turn` speeds up as the hold goes on; `level` is 0 to 1; `ease` fades the pose in. */
export type Beat={held:number,turn:number,level:number,ease:number}
export type Swing={
 y:number,lean:number,yaw:number,roll:number,
 /** Hammer against the body: forward, sideways, and about its own handle. */
 pitch:number,tilt:number,spin:number,
 /** Each leg: back is positive, then outward. */
 legs:readonly [readonly [number,number],readonly [number,number]],
 trail?:boolean}
export type Style={
 whirl:(b:Beat)=>Swing,
 slam:{leap:number,turns:number,hops:number,side:number,back:number},
 burst:{puff:number,bits:number,spike:number,up:number}}
const {sin,cos,abs,max,PI}=Math,{lerp}=T.MathUtils
const run=(a:number,k:number,out=.1)=>[[k*sin(a),out],[k*sin(a+PI),out]] as const

export const styles:readonly Style[]=[
 // 기본: leaning out against the weight, round and round.
 {whirl:({held,turn,level,ease})=>({y:.03*abs(sin(turn*2)),lean:-(.07+.17*level)*ease,yaw:turn,roll:.035*level*sin(held*11),
   pitch:lerp(.13,.19,level),tilt:0,spin:0,legs:run(turn*2,.16+.2*level,.07+.13*level),trail:true}),
  slam:{leap:.55,turns:1,hops:1,side:0,back:.22},burst:{puff:1,bits:1,spike:1,up:1}},
 // 용암섬: stamping from foot to foot while the mountain rumbles overhead.
 {whirl:({held,turn,level,ease})=>{
   const a=turn*.8,s=sin(a),shake=.03*level*sin(held*47)
   return {y:.07*abs(cos(a)),lean:-.1*ease,yaw:.16*s*ease,roll:(.13*s+shake)*ease,pitch:.2+(.24-.1*level)*sin(a*2)*ease,tilt:-.14*s*ease+shake,spin:0,
    legs:[[-.95*max(0,s),.12],[-.95*max(0,-s),.12]]}},
  slam:{leap:.75,turns:0,hops:1,side:0,back:.5},burst:{puff:1.05,bits:1.25,spike:1.35,up:1.9}},
 // 하늘섬: a propeller strong enough to lift its pilot.
 {whirl:({held,turn,level,ease})=>({y:ease*level**.6*(.62+.09*sin(held*4)),lean:-.3*ease,yaw:turn*1.35,roll:0,pitch:lerp(.4,.3,level),tilt:0,spin:0,
   legs:[[.35+.12*sin(held*5),.05],[.55+.12*sin(held*5+1),.05]],trail:true}),
  slam:{leap:1.25,turns:2,hops:1,side:0,back:.1},burst:{puff:1.3,bits:1.1,spike:.8,up:1.2}},
 // 얼음섬: a figure skater's upright spin on one blade.
 {whirl:({turn,level,ease})=>({y:.02,lean:.05*ease,yaw:turn*1.6,roll:.04*sin(turn*.5),pitch:.05,tilt:0,spin:0,
   legs:[[-.04,.02],[(.75+.35*level)*ease,.18]],trail:true}),
  slam:{leap:.6,turns:3,hops:1,side:0,back:.15},burst:{puff:.85,bits:1.35,spike:1.45,up:1.1}},
 // 아마존섬: wide swings from side to side, as if on a vine.
 {whirl:({turn,level,ease})=>{
   const s=sin(turn*.42),c=cos(turn*.42)
   return {y:.05*abs(c),lean:-.06*ease,yaw:-.45*s*ease,roll:.2*s*ease,pitch:.12,tilt:-(.5+.22*level)*s*ease,spin:0,
    legs:[[.25*c,.1+.4*max(0,-s)],[-.25*c,.1+.4*max(0,s)]]}},
  slam:{leap:.45,turns:0,hops:1,side:1.05,back:-.1},burst:{puff:1,bits:1.45,spike:.7,up:1.35}},
 // 심해섬: slow eights under water, feet paddling.
 {whirl:({held,turn,level,ease})=>{
   const a=turn*.3,s=sin(a)
   return {y:ease*(.2+.1*sin(held*2.4)),lean:(.1*sin(a*2)-.12)*ease,yaw:.5*s*ease,roll:.16*cos(a)*ease,pitch:.2+.16*sin(a*2),tilt:-(.42+.1*level)*s*ease,spin:.4*s,
    legs:run(held*7,.42,.12)}},
  slam:{leap:.6,turns:1,hops:1,side:-.5,back:.3},burst:{puff:1.15,bits:1.2,spike:.85,up:1.7}},
 // 사막섬: a sandstorm, low and very fast.
 {whirl:({held,turn,level,ease})=>({y:.02*abs(sin(turn*3)),lean:-(.2+.12*level)*ease,yaw:turn*1.9,roll:.05*level*sin(held*9),pitch:lerp(.3,.27,level),tilt:0,spin:0,
   legs:run(turn*3,.5,.2),trail:true}),
  slam:{leap:.3,turns:4,hops:1,side:0,back:.05},burst:{puff:1.5,bits:1,spike:.75,up:.7}},
 // 다람쥐섬: hopping on the spot, twirling the acorn between the paws.
 {whirl:({turn,level,ease})=>{
   const a=turn*.7,hop=abs(sin(a))
   return {y:(.2+.16*level)*hop*ease,lean:-.08*ease,yaw:turn*.7,roll:0,pitch:.1,tilt:.1*sin(a),spin:turn*1.7,legs:[[.6*hop,.22*hop],[.6*hop,.22*hop]]}},
  slam:{leap:.8,turns:1,hops:2,side:0,back:.3},burst:{puff:.95,bits:1.3,spike:.9,up:1.45}},
 // 달나라섬: long, slow moon leaps with the hammer drifting behind.
 {whirl:({held,turn,level,ease})=>{
   const a=held*1.75,hop=abs(sin(a))
   return {y:(.4+.55*level)*hop*ease,lean:-.12*ease,yaw:turn*.4,roll:.1*cos(a)*ease,pitch:.14,tilt:.22*cos(a)*ease,spin:0,
    legs:[[.55*hop,.16],[-.45*hop,.16]]}},
  slam:{leap:1.7,turns:1,hops:1,side:0,back:.35},burst:{puff:1.05,bits:1.4,spike:1.1,up:1.3}},
 ...fancyStyles
]
