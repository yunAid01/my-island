import {isSeat} from '../homes/house-lots.ts'
import {knowsPet,newcomers,rosters,type PetId} from '../pets/pet-looks.ts'

export function validEnrollment(value:unknown,role:number):value is PetId[]{
 if(!Array.isArray(value)||!isSeat(role))return false
 const seat=role%2
 if(Object.keys(value).length!==value.length)return false
 for(let i=0;i<value.length;i++){
  if(!knowsPet(seat,value[i])||value.indexOf(value[i])!==i)return false
 }
 return true
}

// Fixed slots on a rounded track let pets come and go without making others jump.
const width=3.18,depth=2.82,radius=1.03
const x0=width-radius,z0=depth-radius,arc=Math.PI*radius/2
const half=2*(x0+z0+arc),old=(seat:0|1)=>rosters[seat].length-newcomers.length,slots=old(0)+old(1)
export function playAt(seat:0|1,id:PetId,t:number){
 // The newcomers run halfway between two of the first seven, who keep their places.
 const young=newcomers.findIndex(n=>n===id)
 const slot=young<0?(seat?old(0):0)+rosters[seat].findIndex(p=>p===id):seat*newcomers.length+young+.5
 // A changing pack pace leaves enough room for a separate burst per pet.
 // The first seven stay at least 1.95m apart even on a bend.
 const phase=1.72*t+.19*Math.sin(.59*t)
 const burst=3.5*t+slot*2.16+.16*Math.sin(.74*t+slot)
 const distance=2*t+.8*Math.sin(phase)+.126*Math.sin(burst)+2*half*slot/slots
 const turn=Math.floor(distance/half),sign=turn%2?-1:1
 const d=distance-turn*half
 let x:number,z:number,angle:number
 if(d<2*x0){x=d-x0;z=-depth;angle=0}
 else if(d<2*x0+arc){angle=(d-2*x0)/radius;x=x0+radius*Math.sin(angle);z=-z0-radius*Math.cos(angle)}
 else if(d<half-arc){x=width;z=d-2*x0-arc-z0;angle=Math.PI/2}
 else{angle=Math.PI-(half-d)/radius;x=x0+radius*Math.sin(angle);z=z0-radius*Math.cos(angle)}
 // Choose a fresh gesture at each pass, consistent across connected players.
 const beat=t/2.76+slot*.31,u=beat-Math.floor(beat)
 const roll=Math.sin(Math.floor(beat)*157.3+slot*93.4)*147.39
 const choice=roll-Math.floor(roll)
 const bounce=choice<.52?.22*Math.sin(Math.PI*Math.max(0,Math.min(1,(u-.32)/.22)))**2:0
 const yaw=choice>=.52?Math.sin(Math.PI*u)**4*(choice>.76?.88:-.87):0
 const y=.028*(1-Math.cos(14*t+slot))+bounce
 return {x:sign*x,z:sign*z,y,yaw:yaw+Math.PI/2-angle-(sign<0?Math.PI:0)}
}
