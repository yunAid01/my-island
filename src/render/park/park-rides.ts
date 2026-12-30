import * as T from 'three'
import {group} from '../pets/toys.ts'
import {releaseAt} from './rides/joinery.ts'
import {wheel} from './rides/wheel.ts'
import {carousel} from './rides/carousel.ts'
import {ship} from './rides/ship.ts'
import {worksite} from './rides/yard.ts'

type Ride='wheel'|'carousel'|'ship'
export const constructionSeconds=3.6
export function parkRide(parent:T.Object3D,kind:Ride){
 const root=group(parent)
 root.name='park-'+kind
 const {tick:move,seat,seats}=kind==='wheel'?wheel(root):kind==='carousel'?carousel(root):ship(root)
 let site:ReturnType<typeof worksite>|undefined,started=0
 function tick(t:number,building?:number,aboard?:number){
  if(building!==undefined){
   started=t-building+releaseAt
   if(building<constructionSeconds){
    move(0)
    site??=worksite(root)
    site.show(building)
    if(building<=releaseAt)return
   }else site?.finish()
  }else site?.finish()
  move(aboard??Math.max(0,t-started))
 }
 tick(0)
 return {root,tick,seat,seats}
}
