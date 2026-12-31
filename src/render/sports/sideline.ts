import type * as T from 'three'
import {courts,onMap,type Sport} from '../../world/sports/courts.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import type {Side} from '../../world/sports/rules.ts'

type Pet={root:T.Group,move:(t:number,walk:number,dt:number)=>void}
type Team={pets:readonly Pet[]}
export type Away=(root:Pet['root'])=>boolean
/** The place of somebody's n-th pet beside the court. */
export function linePlace(court:Sport,side:Side,n:number){
 const c=courts[court],yaw=(side<0?.35:-.35)+c.turn
 return {...onMap(c,side*(4.9+.92*n),-(c.d-(court==='futsal'?.5:.95))),y:highlandLevel+.05,yaw,size:1}
}
/** While somebody plays, their pets trot to the far line and watch from there. */
export function sideline(owner:(team:number)=>{court:Sport,side:Side}|undefined,ball:(court:Sport)=>{x:number,z:number}){
 return (teams:readonly Team[],t:number,dt:number,away:Away):Away=>{
  const held=new Set<T.Object3D>()
  teams.forEach((team,i)=>{
   const at=owner(i);if(!at)return
   let n=0
   for(const pet of team.pets){
    if(away(pet.root)||!pet.root.visible)continue
    const p=pet.root.position,to=linePlace(at.court,at.side,n++),x=to.x-p.x,z=to.z-p.z,far=Math.hypot(x,z),step=Math.min(far,(far>12?30:5.2)*dt),walking=far>.06
    if(far>1e-4){p.x+=x/far*step;p.z+=z/far*step}
    p.y=highlandLevel+.05
    const b=ball(at.court),yaw=walking?Math.atan2(x,z):Math.atan2(b.x-p.x,b.z-p.z),turn=Math.atan2(Math.sin(yaw-pet.root.rotation.y),Math.cos(yaw-pet.root.rotation.y))
    pet.root.rotation.set(0,pet.root.rotation.y+turn*(1-Math.exp(-dt*7)),0)
    pet.move(t+i*1.2+n*.68,walking?1:0,dt);held.add(pet.root)
   }
  })
  return root=>held.has(root)||away(root)
 }
}
