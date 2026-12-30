import type * as T from 'three'
import {prepareSister,sister,sisterAt,stops} from '../../../world/residents/sister/day.ts'
import {sisterLines} from '../../../world/residents/sister/talk.ts'
import {clockResident} from '../life/clock-resident.ts'
import {sisterModel} from './model.ts'
import {mug} from './mug.ts'

export function bigSister(scene:T.Object3D,reset:()=>void){
 const told:string[]=[]
 let rig:ReturnType<typeof sisterModel>|undefined,glass:T.Group|undefined
 return clockResident(scene,reset,parent=>{rig=sisterModel(parent,sister);glass=mug(rig.rightHand);return rig},{
  id:'jinju',name:sister.name,at:sisterAt,prepare:prepareSister,place:stop=>stops[stop]!.place,
  lines:(now,hour)=>sisterLines(now.speed?'walk':stops[now.stop]!.scene,hour,told),
  act(_,now,t,near,talking){
   glass!.visible=!now.speed&&stops[now.stop]!.scene==='alley'
   // Up it goes: cheers, then a moment to enjoy it. Otherwise hands behind her back.
   if(now.kind==='cheers')rig!.cheers(Math.max(0,Math.sin(t*1.3)))
   else if(!now.speed&&now.kind!=='stretch'&&(!near||talking))rig!.lean(1)
  }})
}
