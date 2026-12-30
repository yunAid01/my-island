import {islandNow} from '../../island-time.ts'
import type * as T from 'three'
import {walkingHosts} from '../residents/botta/botta.ts'
import {duty} from '../../world/plaza/high-street.ts'

export const coffeeBar={machineX:-1.82,hostX:-1.16,keeperX:.24}
export function cafeTeam(scene:T.Scene){
 const hosts=walkingHosts(scene,true)
 for(const {root} of hosts){root.position.set(coffeeBar.hostX,.24,-2.97);root.scale.setScalar(.95)}
 return (time:number)=>cafeShift(hosts,duty(islandNow()),time)
}
// The tray and hand props are weighted to the existing forearm joints.
export function cafeShift(hosts:ReturnType<typeof walkingHosts>,active:number,t:number){
 for(const [i,{root,body,bones,emote}] of hosts.entries()){
  root.visible=i===active
  if(!root.visible)continue
  const phase=t+i*1.7,offer=.5-.5*Math.cos(phase*1.4)
  body.rotation.y=.14*Math.sin(phase*.88)
  body.scale.y=1+.008*Math.sin(phase*2.3)
  bones[3]!.rotation.x=.16-.33*offer
  bones[4]!.rotation.x=.11+.18*Math.sin(phase*2.5)
  bones[4]!.rotation.y=.14*offer
  emote(phase%8<1.25)
 }
}
