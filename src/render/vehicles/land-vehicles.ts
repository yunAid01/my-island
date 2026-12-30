import {pi,type Kind,type Update} from '../parts/vehicle-parts.ts'
import {type LandVariant,landVariants} from '../../world/vehicles/local-transport.ts'
import * as T from 'three'
import {twoWheels,pedals} from './land/bikes.ts'
import {roadster} from './land/cars.ts'
import {crawler} from './land/crawler.ts'

export function landVehicle(kind:Kind,variant?:LandVariant){
 if(variant&&landVariants[variant]!==kind)variant=undefined
 const root=new T.Group(),updates:Update[]=[]
 root.name='land-'+(variant??kind)
 const seat={bike:1.06,motorbike:.98,car:.82,tank:1.34}[kind]
 let crank=0
 const phase=()=>crank
 if(kind==='tank')crawler(root,seat,updates)
 else if(kind==='car')roadster(root,seat,updates,variant)
 else{
  twoWheels(root,kind==='bike',seat,updates,variant)
  if(kind==='bike')pedals(root,seat,updates,phase)
 }
 function move(seconds:number,distanceThisFrame:number,steering:number){
  const turn=T.MathUtils.clamp(steering,-1,1)
  if(kind==='bike')crank=(crank+distanceThisFrame/(.428*1.8))%(2*pi)
  for(const step of updates)step(seconds,distanceThisFrame,turn)
 }
 move(0,0,0)
 return {root,seat,phase,move}
}
