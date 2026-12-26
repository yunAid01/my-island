import {cityBounds} from './city-district.ts'

type Point={x:number,z:number}
export const cityHelipad={x:-7,z:42} as const
export const cruiseHeight=34
const top=12,push=3.6,drag=.12
export class CityFlight{
 phase:'idle'|'lift'|'tour'|'return'|'land'='idle'
 x=cityHelipad.x as number
 z=cityHelipad.z as number
 y=0
 yaw=Math.PI
 vx=0;vy=0;vz=0
 // What the rotor pushes with right now: the cabin hangs over by atan(a/g).
 ax=0;az=0
 get active(){return this.phase!=='idle'}
 canBoard(p:Point,stars:number,riding:boolean){return !this.active&&!riding&&stars===0&&Math.hypot(p.x-cityHelipad.x,p.z-cityHelipad.z)<3.6}
 board(p:Point,stars:number,riding:boolean){
  if(!this.canBoard(p,stars,riding))return false
  this.reset();this.phase='lift';return true
 }
 returnToPad(){if(this.phase==='tour')this.phase='return';return this.active}
 reset(){this.phase='idle';this.x=cityHelipad.x;this.z=cityHelipad.z;this.y=0;this.yaw=Math.PI;this.vx=this.vy=this.vz=this.ax=this.az=0}
 // The rotor can lean its lift by about twenty degrees, so this is all the push
 // there is, sideways or to slow down again; air drag takes the rest.
 private steer(vx:number,vz:number,t:number){
  let a=vx-this.vx,b=vz-this.vz;const n=Math.hypot(a,b),k=n>push*t?push*t/n:1
  a*=k;b*=k;this.vx+=a;this.vz+=b;this.ax=a/(t||1)+this.vx*drag;this.az=b/(t||1)+this.vz*drag
  this.x+=this.vx*t;this.z+=this.vz*t
  if(Math.hypot(this.vx,this.vz)>.8){const turn=Math.atan2(this.vx,this.vz)-this.yaw;this.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-t*2.4))}
 }
 private climb(to:number,t:number){
  const d=to-this.y,want=Math.sign(d)*Math.min(top,Math.sqrt(2*push*Math.abs(d))+.25)
  this.vy+=Math.max(-push*t,Math.min(push*t,want-this.vy))
  if(Math.abs(d)<.06||(d>0?this.vy*t>=d:this.vy*t<=d)){this.y=to;this.vy=0}else this.y+=this.vy*t
  return this.y===to
 }
 tick(dx:number,dz:number,dt:number){
  const t=Number.isFinite(dt)?Math.max(0,Math.min(.05,dt)):0
  if(this.phase==='lift'){if(this.climb(cruiseHeight,t))this.phase='tour'}
  else if(this.phase==='tour'&&Number.isFinite(dx)&&Number.isFinite(dz)){
   const n=Math.max(1,Math.hypot(dx,dz));this.steer(dx/n*top,dz/n*top,t)
   const x=Math.min(cityBounds.maxX-5,Math.max(cityBounds.minX+5,this.x)),z=Math.min(cityBounds.maxZ-5,Math.max(cityBounds.minZ+5,this.z))
   if(x!==this.x)this.vx=0
   if(z!==this.z)this.vz=0
   this.x=x;this.z=z
  }else if(this.phase==='return'){
   const a=cityHelipad.x-this.x,b=cityHelipad.z-this.z,d=Math.hypot(a,b),v=Math.min(top,Math.sqrt(1.6*push*d))
   if(d<.12){this.x=cityHelipad.x;this.z=cityHelipad.z;this.vx=this.vz=this.ax=this.az=0;this.phase='land'}
   else this.steer(a/d*v,b/d*v,t)
  }else if(this.phase==='land'&&this.climb(0,t))this.reset()
  return {x:this.x,z:this.z}
 }
}
