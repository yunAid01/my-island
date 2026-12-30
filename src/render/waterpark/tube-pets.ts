import type * as T from 'three'
import {hop,hopSeconds,nearTubes,tubeAt,tubeSlot} from '../../world/waterpark/waterpark-tubes.ts'
import {waterparkReserved} from '../../world/waterpark/waterpark.ts'
import {fitPet,setDown,type Pet} from '../island-wide/passengers.ts'
import {takeTube} from './tubes.ts'

const size=.8,sink=.06,order=[0,2,1,3]
export function tubeSeat(role:number,index:number,seconds:number){
 const slot=tubeSlot(role,index),p=tubeAt(slot,seconds)
 takeTube(slot)
 return {...p,y:p.y-sink,size}
}
type Player={root:T.Object3D}
type Frame={active:number,role:number,live:boolean,home:boolean,peerAfloat:boolean,seconds:number,t:number,dt:number}
// Lets a friend's pets drift round the river while the friend swims, slides or
// watches. Leaving the waterpark calls them back.
export function tubePets(notice:(text:string)=>void){
 const on=[false,false],trips=new Map<T.Object3D,{x:number,y:number,z:number,at:number,out:boolean}>()
 return {
  afloat:(seat:number)=>on[seat]!,
  nearby(x:number,z:number,seat:number){
   if(on[seat]&&waterparkReserved(x,z))return {label:'펫 튜브에서 내리기',run:()=>{on[seat]=false}}
   return nearTubes(x,z)?{label:'펫 튜브 태우기',run:()=>{on[seat]=true;notice('펫들이 튜브에 폴짝! 물길을 따라 둥실둥실 떠다녀.')}}:undefined
  },
  carry(teams:readonly {pets:readonly Pet[]}[],players:readonly Player[],{active,role,live,home,peerAfloat,seconds,t,dt}:Frame,away:(root:Pet['root'])=>boolean){
   teams.forEach((team,i)=>{
    const player=players[i]!.root,p=player.position,remote=live&&i!==active
    if(!remote&&on[i]&&!(home&&waterparkReserved(p.x,p.z)))on[i]=false
    const owner=live?(remote?role^1:role):i,here=home&&player.visible,afloat=here&&(remote?peerAfloat:on[i]!)
    team.pets.forEach((pet,j)=>{
     const r=pet.root
     let trip=trips.get(r)
     if(!here||away(r)){if(trip){trips.delete(r);setDown(r)}return}
     if(trip?trip.out===afloat:afloat){
      trip={x:r.position.x,y:r.position.y,z:r.position.z,at:t,out:!afloat};trips.set(r,trip)
     }
     if(!trip)return
     const index=owner%2?order[j]!:j,age=t-trip.at
     if(trip.out){
      const a=player.rotation.y+Math.PI+(j-1.5)*.55,q=hop(trip,{x:p.x+Math.sin(a)*1.1,y:p.y,z:p.z+Math.cos(a)*1.1},age)
      if(q.done){trips.delete(r);setDown(r);return}
      r.position.set(q.x,q.y,q.z);r.rotation.set(0,Math.atan2(p.x-trip.x,p.z-trip.z),0)
     }else{
      const seat=tubeSeat(owner,index,seconds),q=hop(trip,seat,age-j*.12),k=Math.min(1,Math.max(0,age-j*.12)/hopSeconds)
      fitPet(r,1+(size-1)*k)
      r.position.set(q.x,q.y,q.z)
      r.rotation.set(seat.pitch*k,q.done?seat.yaw+.4*Math.sin(seconds*.5+index*1.7):Math.atan2(seat.x-trip.x,seat.z-trip.z),seat.roll*k)
     }
     pet.move(t+i*1.2+j*.68,0,dt)
    })
   })
   return (root:Pet['root'])=>trips.has(root)||away(root)
  }
 }
}
