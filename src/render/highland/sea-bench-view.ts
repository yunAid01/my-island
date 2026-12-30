import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import type {ParkSeat} from '../../world/homestead/park-seats.ts'
import {petPlace,seaBenchSeats,seaTerrace,seaView} from '../../world/homestead/sea-bench.ts'
import {fitPet,type Pet} from '../island-wide/passengers.ts'
import {group} from '../pets/toys.ts'
import {seascape} from './seascape.ts'

type Team={pets:readonly Pet[]}
// Resting on the big bench: the same painted sky and glittering water as from
// the lighthouse, seen past one's own back, with the pets close by.
export function seaBenchView(home:T.Object3D){
 const air=group(home);air.scale.set(1/span,1/rise,1/span)
 const view=seascape(air,{x:seaTerrace.x,y:2,z:seaTerrace.z}),eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion()
 let look=0
 return {
  tick:(t:number,amount:number)=>view(t,amount,look),
  frame(lens:T.Camera,seat:ParkSeat,mix:number){
   if(!(lens instanceof T.PerspectiveCamera))return
   const v=seaView(seat,lens.aspect<1);eye.set(...v.eye);aim.set(...v.aim);look=Math.atan2(aim.x-eye.x,aim.z-eye.z)
   turn.copy(lens.quaternion);lens.position.lerp(eye,mix);lens.lookAt(aim);lens.quaternion.copy(turn.slerp(lens.quaternion,mix))
  },
  pets(seats:readonly (ParkSeat|undefined)[],teams:readonly Team[],t:number,dt:number,away:(root:Pet['root'])=>boolean){
   const settled=new Set<T.Object3D>()
   teams.forEach((team,i)=>{
    const n=seaBenchSeats.indexOf(seats[i]!)
    if(n<0)return
    // The dragon is too big for a cushion and lies on the paving.
    const party=team.pets.filter(p=>!away(p.root)&&!p.root.userData.commanded),small=party.findIndex(p=>p.root.name!=='dragon')
    let rest=1
    party.forEach((pet,j)=>{
     const up=j===small,p=petPlace(n,up?0:rest++),r=pet.root
     if(up)fitPet(r,.7)
     r.position.set(p.x,p.y,p.z);r.rotation.set(0,p.yaw,0);pet.move(t+i*1.2+j*.68,0,dt);settled.add(r)
    })
   })
   return (root:Pet['root'])=>settled.has(root)||away(root)
  }
 }
}
