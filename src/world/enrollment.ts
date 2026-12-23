import {caresFor,rosters,type PetId} from './pet-looks.ts'

export function validEnrollment(value:unknown,role:number):value is PetId[]{
 if(!Array.isArray(value)||!Number.isInteger(role)||role<0||role>3)return false
 const seat=role%2
 if(value.length>rosters[seat]!.length||Object.keys(value).length!==value.length)return false
 for(let i=0;i<value.length;i++){
  if(!caresFor(seat,value[i])||value.indexOf(value[i])!==i)return false
 }
 return true
}

// Fixed slots on a rounded track let pets come and go without making others jump.
const width=3.18,depth=2.82,radius=1.03
const x0=width-radius,z0=depth-radius,arc=Math.PI*radius/2
const half=2*(x0+z0+arc),slots=rosters[0].length+rosters[1].length
export function playAt(seat:0|1,id:PetId,t:number){
 const slot=(seat?rosters[0].length:0)+rosters[seat].findIndex(p=>p===id)
 const distance=2*t+2*half*slot/slots
 const turn=Math.floor(distance/half),sign=turn%2?-1:1
 const d=distance-turn*half
 let x:number,z:number,angle:number
 if(d<2*x0){x=d-x0;z=-depth;angle=0}
 else if(d<2*x0+arc){angle=(d-2*x0)/radius;x=x0+radius*Math.sin(angle);z=-z0-radius*Math.cos(angle)}
 else if(d<half-arc){x=width;z=d-2*x0-arc-z0;angle=Math.PI/2}
 else{angle=Math.PI-(half-d)/radius;x=x0+radius*Math.sin(angle);z=z0-radius*Math.cos(angle)}
 const y=.04*(1-Math.cos(14*t+slot))
 return {x:sign*x,z:sign*z,y,yaw:Math.PI/2-angle-(sign<0?Math.PI:0)}
}
