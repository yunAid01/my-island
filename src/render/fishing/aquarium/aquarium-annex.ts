import type {Scene} from 'three'
import {aquariumAnnex} from '../../../world/fishing/aquarium/aquarium-annex.ts'
import {batch,box,group,oval} from '../../toys.ts'
import {carve} from '../../carvings.ts'

/** A real access gateway, atop the existing first pier piles. No foundations
 *  or objects are placed on the walking lane or anyone's saved land. */
export function aquariumAnnexGate(scene:Scene){
 const {x,y,z}=aquariumAnnex,root=group(scene,x,y,z)
 root.name='aquarium-annex-entrance'
 const ink=0x1a526c,blue=0x49aabd,cream=0xffe9ad
 for(const side of [-1,1]){
  // The actual pier already has its edge piles at x=+-1.68 here.
  box(root,ink,side*1.68,1.55,0,.19,1.5,.19)
  box(root,cream,side*1.68,2.31,0,.27,.13,.27)
  box(root,blue,side*1.68,2.44,0,.36,.18,.36)
 }
 // All spanning elements remain high above a player's walkable headroom.
 box(root,ink,0,2.55,0,3.72,.23,.32)
 box(root,cream,0,2.72,0,3.48,.11,.28)
 box(root,blue,0,2.91,0,1.91,.43,.20)
 for(const face of [-1,1]){
  // Fish-shaped marine badge, not a competing solid building.
  oval(root,cream,0,2.92,face*.12,.37,.17,.037)
  oval(root,cream,-.39,3.00,face*.12,.14,.086,.037).rotation.z=.53
  oval(root,cream,-.39,2.84,face*.12,.14,.086,.037).rotation.z=-.53
  oval(root,ink,.18,2.955,face*.15,.025)
  carve('spark',root,cream,.72,2.91,face*.13,.07,.10,.025)
 }
 batch(root)
 return root
}
