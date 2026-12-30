import type {neighborModel} from '../visual/neighbor-model.ts'
import {snackMotion} from '../../plaza/snack-motion.ts'

export function hostSip({head,body,leftHand,rightHand,sleeve}:ReturnType<typeof neighborModel>){
 const arms=[leftHand.parent!,rightHand.parent!]
 const motion=snackMotion(body,head,[],sleeve)
 function pose(age?:number,kind:'cookie'|'tea'='tea'){
  arms.forEach(arm=>arm.visible=age===undefined)
  if(age===undefined)motion.hide()
  else motion.pose({kind,age})
 }
 return {pose,dispose(){pose();motion.dispose()}}
}
