import {unit as clamp} from '../../world/smooth.ts'
import type {Scene} from 'three'
import {walkingHosts} from '../residents/botta/botta.ts'
import {contactShade} from '../sky/daylight.ts'

import {parkHostRoutes,type ParkMood} from '../../world/park/park-social.ts'
import {group,box,oval} from '../pets/toys.ts'

type Point=readonly [number,number]
const ease=(u:number)=>clamp(u)**2*(3-2*clamp(u))

// Each leg has a different duration. Feet are phase-locked to distance and
// shoulders turn during the pause instead of snapping to the next waypoint.
function itinerary(points:readonly Point[],speed:number){
 let distance=0,lap=0
 const heading=(i:number)=>{
  const [x,z]=points[i%points.length]!,[a,b]=points[(i+1)%points.length]!
  return Math.atan2(a-x,b-z)
 }
 const legs=points.map(([x,z],i)=>{
  const [a,b]=points[(i+1)%points.length]!,dx=a-x,dz=b-z
  const length=Math.hypot(dx,dz),yaw=heading(i),turn=heading(i+1)-yaw
  const stride=length/speed,waiting=.83+.44*(i%3)
  const leg={x,z,dx,dz,yaw,turn:Math.atan2(Math.sin(turn),Math.cos(turn)),length,stride,waiting,from:lap,distance}
  lap+=stride+waiting;distance+=length
  return leg
 })
 return (time:number)=>{
  const t=time%lap,p=legs.find(v=>t<v.from+v.stride+v.waiting)??legs[0]!
  const u=(t-p.from)/p.stride
  const moving=ease(u/.12)*(1-ease((u-.88)/.12))
  // Integrate a symmetric trapezoidal speed profile with short acceleration.
  const a=clamp(u),progress=(a<.12?a*a/.24:a>.88?.88-(1-a)**2/.24:a-.06)/.88
  const change=clamp((t-p.from-p.stride)/p.waiting)
  return {x:p.x+p.dx*progress,z:p.z+p.dz*progress,yaw:p.yaw+p.turn*ease(change),
   phase:(p.distance+progress*p.length)*5.79,moving,gesture:Math.sin(Math.PI*change)**2}
 }
}
export function parkParade(scene:Scene){
 const hosts=walkingHosts(scene)
 let focus=-1,mood:ParkMood='greet',talkAge=0
 const hammers=hosts.map(h=>{
  const hammer=group(h.body,.55,.98,.32);hammer.name='park-toy-hammer'
  box(hammer,0x8f6b43,0,.17,0,.095,.48,.095)
  box(hammer,0xffb636,0,.43,0,.43,.21,.26)
  for(const x of [-.22,.22])oval(hammer,0xed6c76,x,.43,0,.11,.13,.14)
  hammer.visible=false;return hammer
 })
 const actors=hosts.map(({root,body,legs},i)=>{
  const course=itinerary(parkHostRoutes[i]!,1.66+.103*i)
  contactShade(root,1.2)()
  let paused=0,last=0
  return (t:number,p?:{x:number,z:number})=>{
   if(i===focus)paused+=Math.max(0,t-last)
   last=t
   const {x,z,yaw,phase,moving:pace,gesture:idle}=course(t-paused+i*6.81)
   const chatting=i===focus&&!!p
   const moving=chatting?0:pace,gesture=chatting?.7+.3*Math.sin(t*7):idle
   root.position.set(x,.021,z)
   root.rotation.y=chatting?Math.atan2(p!.x-x,p!.z-z):yaw
   body.position.y=.025*moving*Math.sin(phase)**2+.035*gesture
   body.rotation.z=.046*moving*Math.cos(phase)+.08*gesture*Math.sin(5*t)
   body.rotation.x=.029*gesture*Math.cos(5*t)
   if(chatting){
    if(mood==='joke')body.rotation.z+=.14*Math.sin(talkAge*9)
    else if(mood==='laugh'){body.position.y+=.09*Math.abs(Math.sin(talkAge*8));body.rotation.x+=.09*Math.sin(talkAge*7)}
    else if(mood==='surprised'){body.position.y+=.22*Math.sin(Math.PI*clamp(talkAge/.7));body.rotation.x-=.18*(1-clamp(talkAge/.7))}
    else body.rotation.x+=.08*Math.sin(talkAge*4)
   }
   for(const [i,leg] of legs.entries()){
    const swing=(i?1:-1)*Math.sin(phase)
    leg.rotation.x=.456*swing*moving
    leg.position.y=.442+.094*Math.max(0,(i?1:-1)*Math.cos(phase))*moving
   }
  }
 })
 const tick=(t:number,p?:{x:number,z:number},talk=-1,nextMood:ParkMood='greet',age=0)=>{
  focus=talk;mood=nextMood;talkAge=age
  for(const hammer of hammers)hammer.visible=false
  actors.forEach(move=>move(t,p))
  hosts.forEach((h,i)=>(h as typeof h&{emote?:(on:boolean)=>void}).emote?.(i===focus&&(mood==='laugh'||mood==='joke'||Math.sin(t*3)>-.4)))
  // Neighbours exchange little waves and laughs as their promenade paths meet.
  for(let i=0;i<hosts.length;i++)for(let j=i+1;j<hosts.length;j++){
   const a=hosts[i]!,b=hosts[j]!,d=a.root.position.distanceTo(b.root.position)
   if(i===focus||j===focus||d>4.8)continue
   const play=Math.sin(t*2.4+i+j)**2
   a.body.rotation.z+=.10*play;b.body.rotation.z-=.10*play
   a.body.position.y+=.045*play;b.body.position.y+=.045*(1-play)
   if(Math.floor(i/2)===Math.floor(j/2)&&d<3.5&&play>.65){
    const prank=Math.floor(t/8)%2===0?i:j,victim=prank===i?b:a
    hammers[prank]!.visible=true;hammers[prank]!.rotation.z=-.8+.6*Math.sin(t*5)
    victim.body.position.y+=.13*play;victim.body.rotation.x-=.14*play
   }
   if(play>.65){(a as typeof a&{emote?:(on:boolean)=>void}).emote?.(true);(b as typeof b&{emote?:(on:boolean)=>void}).emote?.(true)}
  }
 }
 return Object.assign(tick,{positions:()=>hosts.map(h=>h.root.position)})
}
