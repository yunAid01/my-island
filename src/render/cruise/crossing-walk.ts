import type * as T from 'three'
import {wrapHeading} from '../../world/land/stride.ts'
import {hiddenOnDeck,step} from '../../world/cruise/stroll.ts'
import {ship} from '../../world/cruise/route.ts'
import {heel,heelAt,trail,type Heel} from '../../world/cruise/trail.ts'

const pace=4.3,soft=(k:number)=>k*k*(3-2*k)
type Vec={set:(x:number,y:number,z:number)=>unknown}
// On the way to 꾸버랜드 the deck is free to walk as well. The figure and the
// pets stay in the little group that carries them; only their places change.
// `side` is the side of the ship the open sea is on, 1 for port.
export function crossingWalk(seat:T.Object3D,size:number){
 let me:{x:number,z:number,yaw:number}|undefined,mix=0,steep=0,side=1
 const steps=trail(),pets:Heel[]=[]
 const view=()=>({x:side*.8,z:.6})
 return {
  on:()=>!!me,
  /** Steps by the screen: up is away from the lens. Returns the metres walked. */
  push(x:number,z:number,dt:number,home:boolean){
   side=home?-1:1
   const l=Math.hypot(x,z);if(l<.15&&!me)return 0
   me??={x:side*2.3,z:-11,yaw:side*Math.PI/2}
   mix=Math.min(1,mix+dt*1.4)
   const v=view(),k=l>.15?pace*dt/Math.max(1,l):0,p=step('deck',me,(-v.z*x-v.x*z)*k,(v.x*x-v.z*z)*k),dx=p.x-me.x,dz=p.z-me.z,moved=Math.hypot(dx,dz)
   if(moved>.0005)me.yaw+=wrapHeading(Math.atan2(dx,dz)-me.yaw)*(1-Math.exp(-14*dt))
   me.x=p.x;me.z=p.z;steps.push({...p,y:0})
   steep+=((hiddenOnDeck(me,-v.x,-v.z,.43)?1:0)-steep)*Math.min(1,dt*3)
   seat.children.forEach((c,i)=>{
    const turn=seat.rotation.y,s=Math.sin(turn),q=Math.cos(turn)
    let at={x:me!.x,z:me!.z,yaw:me!.yaw}
    if(i){
     const x=c.position.x*size,z=c.position.z*size,was=pets[i]??{x:seat.position.x+x*q+z*s,y:0,z:seat.position.z-x*s+z*q,yaw:turn+c.rotation.y,step:0}
     at=pets[i]=heel(was,steps.back(heelAt(i-1))??was,dt)
    }
    const a=at.x-seat.position.x,b=at.z-seat.position.z
    c.position.x=(a*q-b*s)/size;c.position.z=(a*s+b*q)/size;c.rotation.y=at.yaw-turn
   })
   return moved
  },
  /** Blends the film's own shot into a lens that follows the walker. */
  frame(boat:T.Object3D,eye:T.Vector3,look:T.Vector3,narrow:boolean){
   if(!me)return
   const v=view(),k=soft(mix),s=Math.sin(boat.rotation.y),c=Math.cos(boat.rotation.y),lerp=(a:number,b:number,u:number)=>a+(b-a)*u
   const back=lerp(narrow?9:8,narrow?6:5,steep),up=lerp(5.2,narrow?14:11.5,steep),deck=boat.position.y+ship.deck
   const world=(to:Vec&T.Vector3,x:number,y:number,z:number)=>to.set(lerp(to.x,boat.position.x+x*c+z*s,k),lerp(to.y,deck+y,k),lerp(to.z,boat.position.z-x*s+z*c,k))
   world(eye,me.x-v.x*back,up,me.z-v.z*back);world(look,me.x+v.x*3*(1-steep),1.2,me.z+v.z*3*(1-steep))
  }
 }
}
