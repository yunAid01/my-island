import {cityBounds} from './city-district.ts'

type Point={x:number,z:number}
export const cityHelipad={x:-7,z:42} as const
export const cruiseHeight=34
export class CityFlight{
 phase:'idle'|'lift'|'tour'|'return'|'land'='idle'
 x=cityHelipad.x as number
 z=cityHelipad.z as number
 y=0
 yaw=Math.PI
 get active(){return this.phase!=='idle'}
 canBoard(p:Point,stars:number,riding:boolean){return !this.active&&!riding&&stars===0&&Math.hypot(p.x-cityHelipad.x,p.z-cityHelipad.z)<3.6}
 board(p:Point,stars:number,riding:boolean){
  if(!this.canBoard(p,stars,riding))return false
  this.reset();this.phase='lift';return true
 }
 returnToPad(){if(this.phase==='tour')this.phase='return';return this.active}
 reset(){this.phase='idle';this.x=cityHelipad.x;this.z=cityHelipad.z;this.y=0;this.yaw=Math.PI}
 tick(dx:number,dz:number,dt:number){
  const t=Number.isFinite(dt)?Math.max(0,Math.min(.05,dt)):0
  if(this.phase==='lift'){this.y=Math.min(cruiseHeight,this.y+t*10);if(this.y===cruiseHeight)this.phase='tour'}
  else if(this.phase==='tour'&&Number.isFinite(dx)&&Number.isFinite(dz)){
   const n=Math.max(1,Math.hypot(dx,dz))
   this.x=Math.min(cityBounds.maxX-5,Math.max(cityBounds.minX+5,this.x+dx/n*t*12))
   this.z=Math.min(cityBounds.maxZ-5,Math.max(cityBounds.minZ+5,this.z+dz/n*t*12))
   if(dx||dz)this.yaw=Math.atan2(dx,dz)
  }else if(this.phase==='return'){
   const a=cityHelipad.x-this.x,b=cityHelipad.z-this.z,d=Math.hypot(a,b)
   if(d<=t*12){this.x=cityHelipad.x;this.z=cityHelipad.z;this.phase='land'}
   else{this.x+=a/d*t*12;this.z+=b/d*t*12;this.yaw=Math.atan2(a,b)}
  }else if(this.phase==='land'){
   this.y=Math.max(0,this.y-t*10)
   if(this.y===0)this.reset()
  }
  return {x:this.x,z:this.z}
 }
}
