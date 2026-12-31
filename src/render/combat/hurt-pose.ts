import * as T from 'three'
import {ouchRules,type Ouch} from '../../world/combat/ouch.ts'
import type {Body} from './woozy.ts'

type Hurt={kind:Ouch,at:number,side:number}
const hurts=new WeakMap<T.Object3D,Hurt>(),clock=()=>performance.now()/1000
const {smoothstep:smooth,lerp}=T.MathUtils,{sin,cos,exp,max,min,PI}=Math
/** Shows somebody taking a blow. Anything may call it, in a fight or not; `side` is 1 when it came from their left. */
export function ouch(root:T.Object3D,kind:Ouch,side=1){hurts.set(root,{kind,side:side<0?-1:1,at:clock()})}
/** A swing of one's own, or getting dizzy, ends it at once. */
export const recovered=(root:T.Object3D)=>{hurts.delete(root)}
export const hurting=(root:T.Object3D)=>{const h=hurts.get(root);return h&&clock()-h.at<ouchRules[h.kind].long?h.kind:undefined}
/** Adds the blow to the pose of this frame. Whatever leaves the ground comes back down before it ends. */
export function hurtPose(root:T.Object3D,b:Body){
 const h=hurts.get(root);if(!h)return
 const t=clock()-h.at,{long}=ouchRules[h.kind]
 if(t>=long||t<0){hurts.delete(root);return}
 moves[h.kind](t,b,h.side)
}
const flail=({arms}:Body,wide:number,ahead:number,wild=0)=>arms.forEach((a,i)=>{a.rotation.z+=(i?1:-1)*(wide+wild*sin(i*2));a.rotation.x+=ahead})
/** Quick little steps that catch the balance. */
const steps=({limbs}:Body,t:number,pace:number,stride:number,k:number)=>limbs.forEach((l,i)=>{const p=t*pace+i*PI;l.place(max(0,sin(p))*.15*k,cos(p)*stride*k,sin(p)*.35*k)})
const moves:Record<Ouch,(t:number,b:Body,side:number)=>void>={
 stagger(t,b){
  const e=exp(-5.2*t)*(1-smooth(t,.45,.62)),on=smooth(t,0,.05)
  b.body.rotation.x-=.74*e*on;b.head.rotation.x-=.42*e*on;b.head.rotation.z+=.24*sin(t*22)*e;b.body.position.y+=.13*sin(PI*min(1,t/.18))*(t<.18?1:0)
  flail(b,1.5*e*on,-.5*e*on);steps(b,t,17,-.2,e+.4*(1-smooth(t,.35,.6)))
 },
 stumble(t,b){
  const e=smooth(t,0,.08)*(1-smooth(t,.3,.72)),dip=smooth(t,.05,.2)*(1-smooth(t,.35,.62))
  b.body.rotation.x+=.6*e;b.head.rotation.x-=.42*e;b.body.position.y-=.1*dip;flail(b,.5*e,-1.7*e+.35*sin(t*26)*e);steps(b,t,23,.27,e)
 },
 spin(t,b,side){
  const u=smooth(t,0,.56),e=sin(PI*min(1,t/.6)),turn=2*PI*u*side,air=.17*sin(PI*min(1,t/.34))*(t<.34?1:0),woozy=t>.5?.16*sin((t-.5)*24)*(1-smooth(t,.55,.78)):0
  b.body.rotation.y+=u<1?turn:0;b.body.rotation.z+=.3*e*side+woozy;b.body.position.y+=air;b.head.rotation.y-=.5*e*side;flail(b,1.35*e,0)
  b.limbs.forEach((l,i)=>l.place(air+(i?.05:.02)*e,(i?-.1:.12)*e,air*-.6,.05*e,u<1?turn:0))
 },
 launch(t,b){
  // Off the feet, down on the seat with a bounce, a moment to sit there and then up again.
  const fly=min(1,t/.36),up=.72*sin(PI*fly)+(t>.36?.12*max(0,sin((t-.36)*PI/.16))*(t<.52?1:0):0),sit=smooth(t,.12,.36)*(1-smooth(t,.86,1.2)),back=smooth(t,0,.1)*(1-smooth(t,.3,.5))
  b.body.position.y=lerp(b.body.position.y,-.3,sit)+up;b.body.rotation.x=lerp(b.body.rotation.x,-.16,sit)-.62*back;b.body.rotation.y*=1-sit
  b.head.rotation.x+=.34*back+(t>.4?.2*sin((t-.4)*15)*exp(-(t-.4)*5):0);b.head.rotation.z+=.15*sin(t*13)*sit
  b.arms.forEach((a,i)=>{a.rotation.x=lerp(a.rotation.x,-2.2*back+(i?.5:-.75)*(1-back),max(back,sit));a.rotation.z=lerp(a.rotation.z,(i?1:-1)*(.5+1*back),max(back,sit))})
  b.limbs.forEach((l,i)=>l.place(.06*sit+up+.1*back,.52*sit+.12*back,-1.25*sit-.4*back+.12*sin(t*19+i)*back,.07*sit))
 },
 squash(t,b){
  const down=smooth(t,0,.05)*(1-smooth(t,.3,.48)),after=t>.44?exp(-(t-.44)*6)*sin((t-.44)*24):0,jelly=down*.07*sin(t*32)*exp(-t*5)
  const flat=.42*down-.2*after*(1-smooth(t,.8,.95))+jelly
  b.body.scale.set(1+.55*flat,1-flat,1+.55*flat);flail(b,.95*down,0);b.head.rotation.x-=.1*down
  const hop=.2*sin(PI*min(1,max(0,(t-.44)/.24)));b.body.position.y+=hop;b.limbs.forEach((l,i)=>l.place(hop,0,-.4*hop,.11*down*(i?1:1)))
 },
 splat(t,b){
  const hit=smooth(t,0,.05)*exp(-6*max(0,t-.05)),shake=smooth(t,.24,.34)*(1-smooth(t,.82,1.05)),w=sin(t*44)
  b.body.rotation.x-=.5*hit;b.head.rotation.x-=.34*hit;b.body.rotation.y+=.34*w*shake;b.body.rotation.x+=.2*shake;b.head.rotation.y-=.62*sin(t*44-.7)*shake;b.head.rotation.z+=.2*sin(t*44+1)*shake;b.head.rotation.x+=.24*shake
  b.arms.forEach((a,i)=>{a.rotation.z+=(i?1:-1)*(.8*hit+(.6+.3*w)*shake);a.rotation.x-=.9*hit})
 }
}
