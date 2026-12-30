import type * as T from 'three'; import {roundPosterior,roundHair} from '../../people/posterior-head.ts'
import {group} from '../../pets/toys.ts'
import {sculpture,type neighborModel} from './neighbor-model.ts'
import {neighborStance} from './neighbor-stance.ts'
import {garment,limb} from '../../people/folk-body.ts'
import {skin} from '../../people/folk-spec.ts'
import {newFace} from '../newcomers/face.ts'
import {kit,shade} from '../newcomers/kit.ts'
import {friends} from '../townsfolk/friends.ts'
import type {FriendResident} from '../../../world/residents/roster/friend-residents.ts'

// Neighbours of the two friend worlds: drawn like everyone else, and able to
// do whatever the five of 꾸익섬 do. Each has three ways to wear their colours.
export function friendResidentModel(parent:T.Object3D,spec:FriendResident,variant=0):ReturnType<typeof neighborModel>{
 const person=friends[spec.id]!,{top,bottom}=person.build
 const [t,b]=([[top,bottom],[shade(top,.24),top],[bottom,shade(top,-.2)]] as const)[variant%3]!
 const build={...person.build,top:t,bottom:b,...(person.build.sleeve===top?{sleeve:t}:{})}
 const root=group(parent),body=group(root),[wide,high]=build.head??[1,1],headY=1.45-.5*(1-high),head=group(body,0,headY,0)
 root.name='friend-resident-'+spec.id
 head.scale.set(wide,high,Math.sqrt(wide))
 const {open,shut,talk}=newFace(person.face),skull=sculpture(open)
 skull.rings(skin,[[-.566,.102,.104],[-.543,.304,.309],[-.491,.454,.421],[-.4,.561,.48],[-.265,.637,.536],[-.129,.664,.554],
  [.04,.679,.562],[.183,.67,.55],[.31,.622,.509],[.45,.503,.403],[.532,.343,.27],[.566,.067,.064]],32,.802)
 const face=skull.mesh(head,'friend-face');roundPosterior(face.geometry)
 garment(body,build)
 const right=limb(root,body,build,-1),left=limb(root,body,build,1)
 const k=kit(head,body,right.hand);person.wear(k);k.finish();roundHair(head)
 const seed=Array.from(spec.id).reduce((h,c)=>(h*31+c.charCodeAt(0))%65521,0)*.017
 return {root,body,head,leftHand:left.hand,rightHand:right.hand,sleeve:build.sleeve??t,
  ...neighborStance({root,body,head,pair:[right,left],seed,prop:'',face,open,blink:shut,speech:talk,headY})}
}
