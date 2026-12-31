import * as T from 'three'
import {wrapHeading} from '../../world/land/stride.ts'
import type {Deck} from '../../world/cruise/deck-pose.ts'
import {hiddenOnDeck,aboardAt,clearOn,crossing,dock,inside,route,step,waitEnds,type Foot,type Rung} from '../../world/cruise/stroll.ts'
import {waitingSeat} from '../../world/cruise/ports.ts'
import {pier} from '../../world/cruise/pier.ts'
import {quay} from '../../world/cruise/quay.ts'
import {ship} from '../../world/cruise/route.ts'
import {aboard,callAt,frontRest,hillRest,riderSeat,shipAt,type Place,type Port} from '../../world/cruise/timetable.ts'
import type {strollers} from './strollers.ts'

type Body={x:number,y:number,z:number,yaw:number}
type Way={port:Port,ship:number,rungs:Rung[],pace:number,wait:number,done:(ship:number)=>void}
const ashorePace=5.6,deckPace=4.3,hurry=8.5,{hypot}=Math
const top=6.9+pier.floor
/** How a passenger on foot is framed; `hidden` when something tall is in the way. */
export type Afoot={hidden:(dx:number,dz:number,rise:number)=>boolean}
// The player's own feet at the harbours and on deck. Undefined means seated.
export function onFoot(crowd:ReturnType<typeof strollers>,now:()=>number){
 let body:Body|undefined,way:Way|undefined,inward:Foot[]=[],push={x:0,z:0},moved=0,before=0,quiet=-9,here:number|Port='hill'
 const seat=(who:number,on:number|Port)=>typeof on==='string'?waitingSeat(on,who):riderSeat(who)
 /** The free spot right in front of one's own seat. */
 function rise(who:number,on:number|Port):Body{
  const s=seat(who,on),y=on==='hill'?top:on==='front'?quay.y:ship.deck,ground=typeof on==='string'?on:'deck'
  for(let d=.6;d<1.4;d+=.05){const x=s.x+Math.sin(s.yaw)*d,z=s.z+Math.cos(s.yaw)*d;if(clearOn(ground,x,z))return {x,y,z,yaw:s.yaw}}
  return {...s,y}
 }
 function go(b:Body,x:number,z:number,dt:number){
  const dx=x-b.x,dz=z-b.z,d=hypot(dx,dz)
  if(d>.0005){b.yaw+=wrapHeading(Math.atan2(dx,dz)-b.yaw)*(1-Math.exp(-14*dt));moved+=d}
  b.x=x;b.z=z
 }
 function follow(b:Body,w:Way,dt:number){
  let left=w.pace*dt
  while(left>0&&w.rungs.length){
   // The gangway has to be down before one steps on it.
   if(w.rungs.length<=w.wait&&(w.port==='hill'?hillRest:frontRest)-callAt(w.port,now()).left<1.5)return
   const to=w.rungs[0]!,d=hypot(to.x-b.x,to.y-b.y,to.z-b.z),k=d<=left?1:left/d
   b.y+=(to.y-b.y)*k;go(b,b.x+(to.x-b.x)*k,b.z+(to.z-b.z)*k,dt)
   if(k<1)return
   left-=d;w.rungs.shift()
  }
 }
 function steps(b:Body,on:number|Port,dt:number,lens:T.Camera|undefined){
  const l=Math.max(1,hypot(push.x,push.z));let x=push.x/l,z=push.z/l
  if(typeof on==='number'){
   // Up on the screen is away from the lens, whichever way the ship lies.
   const e=lens?.matrixWorld.elements,view=e?Math.atan2(-e[8]!,-e[10]!):0,s=Math.sin(view),c=Math.cos(view),wx=-c*x-s*z,wz=s*x-c*z,yaw=shipAt(on,now()).yaw,k=Math.sin(yaw),q=Math.cos(yaw)
   x=wx*q-wz*k;z=wx*k+wz*q
  }
  const pace=typeof on==='number'?deckPace:ashorePace,p=step(typeof on==='string'?on:'deck',b,x*pace*dt,z*pace*dt)
  go(b,p.x,p.z,dt)
 }
 return {
  at:():Afoot|undefined=>{
   const b=body;if(!b)return undefined
   return {hidden(dx,dz,up){if(typeof here==='string')return false;const yaw=shipAt(here,now()).yaw,k=Math.sin(yaw),c=Math.cos(yaw);return hiddenOnDeck(b,dx*c-dz*k,dx*k+dz*c,up)}}
  },
  stop(){body=way=undefined;inward=[];moved=0;quiet=-9},
  push(x:number,z:number){push={x,z}},
  stride:()=>moved,
  boarding:()=>!!way,
  idle:(t:number)=>t-quiet>.8,
  byChair(who:number,on:number|Port){const s=seat(who,on);return !!body&&hypot(s.x-body.x,s.z-body.z)<1.35},
  /** Sets out for the ship; false when it leaves too soon to be reached. */
  board(port:Port,who:number,done:(ship:number)=>void){
   const {ship:i,wait,left}=callAt(port,now());if(way)return true
  if(wait>0||left<3)return false
   const from=body??rise(who,port),rungs:Rung[]=[...route(port,from,dock(port)).map(p=>({...p,y:from.y})),...crossing(port)]
   let length=0,a:Rung=from;for(const b of rungs){length+=hypot(b.x-a.x,b.y-a.y,b.z-a.z);a=b}
   const pace=Math.max(ashorePace*.8,length/Math.max(.1,left-2.8));if(pace>hurry)return false
   body=from;way={port,ship:i,rungs,pace,wait:crossing(port).length,done};return true
  },
  tick(on:number|Port,who:number,t:number,lens:T.Camera|undefined):'inland'|void{
   const gone=Math.max(0,t-before),dt=Math.min(.05,gone);before=t;moved=0;here=on
   const pushed=hypot(push.x,push.z)>.15;if(pushed)quiet=t
   if(way&&body){
    const w=way,b=body
    // Slept through the last seconds: whoever was past the pier is aboard.
    const missed=callAt(w.port,now()).wait>0
    if(missed&&w.rungs.length>=w.wait){way=undefined;return}
    // On the pier the keys take over again; on the gangway one walks on.
    if(pushed&&w.rungs.length>w.wait){way=undefined}
    else{
     follow(b,w,Math.min(.25,gone));crowd.walk(who,'pier',b)
     if(missed||!w.rungs.length){
      way=undefined
      if(w.port==='hill'){body={x:aboardAt.x,y:ship.deck,z:aboardAt.z,yaw:-Math.PI/2};here=w.ship;crowd.walk(who,w.ship,body);inward=route('deck',body,inside(who))}else body=undefined
      w.done(w.ship)
     }
     return
    }
   }
   if(!pushed&&!body)return
   body??=rise(who,on)
   if(pushed){inward=[];steps(body,on,dt,lens)}
   else if(inward.length){
    // On through the gate, so that the pets come aboard as well.
    const to=inward[0]!,d=hypot(to.x-body.x,to.z-body.z),k=Math.min(1,ashorePace*.8*Math.min(.25,gone)/Math.max(d,.001))
    go(body,body.x+(to.x-body.x)*k,body.z+(to.z-body.z)*k,dt);if(k===1)inward.shift()
   }
   crowd.walk(who,typeof on==='number'?on:'pier',body)
   if(on==='front'&&body.z<waitEnds)return 'inland'
  },
  place(on:number|Port):Place|undefined{return body&&(typeof on==='number'?aboard(on,now(),body):body)},
  packet(on:number|Port):Deck|undefined{const r=(n:number)=>Math.round(n*100)/100;return body&&(typeof on==='number'?[r(body.x),r(body.z),r(wrapHeading(body.yaw)),on]:[0,0,0,-1])}
 }
}
