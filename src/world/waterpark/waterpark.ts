import {span} from '../land/scale.ts'
import {helterDuration,helterLadder,helterPoint,inRiver,riverFloor,westProps} from './waterpark-west.ts'

// The whole addition is seaward of the old west lookout. All coordinates are
// actual player-world metres, not terrain-grid units.
export const waterparkDeck={left:-41.6,right:-10.4,back:103.7,front:118.4,y:.28} as const
export const waterparkClubGate={left:-19.7,right:-17.1} as const
export const waterparkGate={left:-10.8,right:-8.54,back:14*span+15.86,front:14*span+18.43} as const
export const waterparkGoal={x:-11.8,z:(waterparkGate.back+waterparkGate.front)/2} as const
export const waterparkPools=[
 {left:-25.6,right:-15.2,back:106.45,front:114.65,depth:.93},
 {left:-14.2,right:-11.25,back:114.2,front:117.55,depth:.43}
] as const
export const waterparkLadder={x:-12.75,z:106.55} as const
export const waterparkSlideDuration=4.6
type Rect={left:number,right:number,back:number,front:number}
const contains=(r:Rect,x:number,z:number)=>x>=r.left&&x<=r.right&&z>=r.back&&z<=r.front
const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)}
export const waterparkCabin={left:-25.3,right:-22.7,back:115.65,front:117.9,x:-24,z:116.775} as const
export const waterparkProps=[
 // Loungers and shade pavilion bases, changing cabin, slide tower.
 {left:-24.2,right:-22.4,back:104.05,front:105.5},
 {left:-21.5,right:-19.7,back:104.05,front:105.5},
 {left:-18.7,right:-16.9,back:104.05,front:105.5},
 waterparkCabin,
 {left:-14.3,right:-12.80,back:106.03,front:107.1},
 ...westProps
] as const
export function waterparkReserved(x:number,z:number){
 return contains(waterparkDeck,x,z)||contains(waterparkGate,x,z)
}
export function waterparkPoolFloor(pool:typeof waterparkPools[number],x:number,z:number){
 const edge=Math.min(x-pool.left,pool.right-x,z-pool.back,pool.front-z)
 return waterparkDeck.y-pool.depth*smooth(Math.max(0,edge)/(.88))
}
export function waterparkGround(x:number,z:number):number|null|undefined{
 if(contains(waterparkGate,x,z))return z>waterparkGate.back+.17&&z<waterparkGate.front-.17?waterparkDeck.y:null
 if(!contains(waterparkDeck,x,z))return undefined
 if(x>waterparkDeck.right-.18&&!(z>waterparkGate.back+.17&&z<waterparkGate.front-.17)||
  x<waterparkDeck.left+.37||z<waterparkDeck.back+.21||z>waterparkDeck.front-.21&&!(x>waterparkClubGate.left+.16&&x<waterparkClubGate.right-.16))return null
 if(waterparkProps.some(r=>contains(r,x,z)))return null
 const pool=waterparkPools.find(r=>contains(r,x,z))
 return pool?waterparkPoolFloor(pool,x,z):inRiver(x,z)?riverFloor(x,z):waterparkDeck.y
}
export const waterparkSwimming=(x:number,z:number)=>waterparkPools.some(p=>contains(p,x,z)&&waterparkPoolFloor(p,x,z)<waterparkDeck.y-.18)||inRiver(x,z)&&riverFloor(x,z)<waterparkDeck.y-.18
export const waterparkSlides=[
 {name:'워터슬라이드',ladder:waterparkLadder,duration:waterparkSlideDuration,yaw:-Math.PI/2,point:waterparkSlidePoint},
 {name:'회오리 슬라이드',ladder:helterLadder,duration:helterDuration,yaw:0,point:helterPoint}
] as const
export const waterparkSlideAt=(x:number,z:number)=>waterparkSlides.find(s=>Math.hypot(x-s.ladder.x,z-s.ladder.z)<1.12)
export const nearWaterparkSlide=(x:number,z:number)=>!!waterparkSlideAt(x,z)
export const waterparkSlideEnd={x:-18.1,z:109.15}
export const inSlidePose=(x:number,y:number,z:number)=>x<=-14.05&&x>=-18.25&&z>=106.3&&z<=109.5&&y>waterparkDeck.y+.08||
 x>=-28.8&&x<=-22.7&&z>=107.8&&z<=110.7&&y>waterparkDeck.y+.08
export const inSwimPose=(x:number,y:number,z:number)=>waterparkSwimming(x,z)&&y<waterparkDeck.y-.14
export function waterparkSlidePoint(seconds:number){
 // Climb the actual stepped stair, then glide along the descending curved flume.
 const t=Math.max(0,Math.min(waterparkSlideDuration,seconds))
 if(t<1.6){const u=t/1.6;return {x:-12.75-u*1.35,z:106.55,y:waterparkDeck.y+2.65*u,yaw:-Math.PI/2,climb:true}}
 const u=(t-1.6)/(waterparkSlideDuration-1.6),progress=.28*u+.72*u*u
 return {x:-14.1-4*progress,z:106.55+2.6*progress,y:waterparkDeck.y+2.65*(1-progress)**2-.93*smooth((progress-.72)/.28),yaw:Math.atan2(-4,2.6),climb:false}
}

export function waterparkRide(){
 let trip:{x:number,z:number,now:number,role:number,slide:typeof waterparkSlides[number]}|undefined
 function begin(x:number,z:number,now:number,role:number){
  const slide=waterparkSlideAt(x,z)
  if(trip||!slide||waterparkGround(x,z)===null)return false
  trip={x,z,now,role,slide};return true
 }
 function step(now:number,role:number){
  if(!trip||trip.role!==role)return undefined
  const age=Math.max(0,now-trip.now),approach=.48,{ladder,duration,yaw,point}=trip.slide
  if(age<approach){
   const u=smooth(age/approach),x=trip.x+(ladder.x-trip.x)*u,z=trip.z+(ladder.z-trip.z)*u
   return {x,z,y:waterparkDeck.y,yaw,climb:true}
  }
  const p=point(age-approach)
  if(age>=approach+duration)trip=undefined
  return p
 }
 return {begin,step,busy:()=>!!trip,isRole:(role:number)=>trip?.role===role,cancel(){trip=undefined}}
}
