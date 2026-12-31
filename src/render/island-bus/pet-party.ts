import type * as T from 'three'
import type {Place} from '../../world/island-bus/lane.ts'
import {cushion,inBus,petPlace} from '../../world/island-bus/seats.ts'
import {fitPet,type Pet} from '../island-wide/passengers.ts'
import {outside,sideOf,type passage} from './passage.ts'
import {doorOf} from '../../world/island-bus/lines/stops.ts'

const sitting=.55
type Team={pets:readonly Pet[],owner:number|undefined}
// The pets of whoever is aboard follow through the door to the seats across,
// and out again after their owner.
export function petParty(pass:ReturnType<typeof passage>){
 const queue=new Map<T.Object3D,number>(),seated=new Set<T.Object3D>()
 return {
  waiting:()=>queue.size>0,all:()=>[...seated],
  clear(){queue.clear();seated.clear()},
  tick(teams:readonly Team[],bus:Place|undefined,stage:'in'|'ride'|'out',exit:number|undefined,t:number,dt:number,away:(root:Pet['root'])=>boolean){
   const aboard=new Set<T.Object3D>()
   teams.forEach(({pets,owner})=>pets.forEach((pet,k)=>{
    const {root}=pet
    if(bus&&owner!==undefined){
     if(stage==='in'&&!seated.has(root)&&!queue.has(root)&&!away(root))queue.set(root,t+.35+.2*k)
     if(t>=(queue.get(root)??Infinity)){queue.delete(root);seated.add(root);pass.enter(root,bus,petPlace(owner,k),cushion,t,3.4)}
     if(stage==='out'&&seated.has(root)&&!pass.going(root)){const side=sideOf(bus,doorOf(bus,exit));pass.leave(root,bus,petPlace(owner,k),cushion,outside(bus,side,.2,.7+k*.6),side,t+.4+.2*k)}
    }
    if(!seated.has(root))return
    const w=pass.step(root,t)
    if(w){
     fitPet(root,1+(sitting-1)*w.size);root.position.set(w.x,w.y,w.z);root.rotation.set(0,w.yaw,0);pet.move(t+k*.68,w.sits?0:w.walked,dt);aboard.add(root)
     if(w.done&&stage!=='in')seated.delete(root)
     return
    }
    if(!bus||owner===undefined||stage==='out'){seated.delete(root);return}
    const q=inBus(bus,petPlace(owner,k));fitPet(root,sitting);root.position.set(q.x,q.y,q.z);root.rotation.set(0,q.yaw,0);pet.move(t+k*.68,0,dt);aboard.add(root)
   }))
   return (root:Pet['root'])=>aboard.has(root)||away(root)
  }
 }
}
