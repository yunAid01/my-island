import type * as T from 'three'
import {tideLine} from '../../world/harbor/marina.ts'
import {clubGangway,clubRampHeight} from '../../world/boats/watercraft-site.ts'
import {box,group,batch} from '../pets/toys.ts'

export function clubGangwayModel(parent:T.Object3D){
 const root=group(parent),g=clubGangway
 root.name='club-gangway'
 const x=(g.left+g.right)/2,n=Math.ceil((g.front-g.back)/.28),step=(g.front-g.back)/n
 const board=[0xc79965,0xdab27b,0xc08a52],rail=0x24687c
 for(let i=0;i<n;i++){
  const z=g.back+(i+.5)*step,h=clubRampHeight(z)-tideLine
  const dy=clubRampHeight(z+step/2)-clubRampHeight(z-step/2)
  box(root,board[i%3]!,x,h-.065,z,g.right-g.left,.13,Math.hypot(step,dy)+.01).rotation.x=-Math.atan2(dy,step)
 }
 const count=Math.ceil((g.front-g.back)/.65)
 for(const side of [-1,1])for(let i=0;i<=count;i++){
  const px=side<0?g.left:g.right,z=g.back+(g.front-g.back)*i/count
  const y=clubRampHeight(z)-tideLine
  box(root,rail,px,y+.43,z,.12,.86,.12)
  if(i<count){
   const end=g.back+(g.front-g.back)*(i+1)/count
   const to=clubRampHeight(end)-tideLine,dy=to-y
   box(root,rail,px,(y+to)/2+.75,(z+end)/2,.10,.09,Math.hypot(end-z,dy)).rotation.x=-Math.atan2(dy,end-z)
  }
 }
 for(const z of [g.back+.45,g.front-1.6])for(const px of [g.left+.2,g.right-.2]){
  const h=clubRampHeight(z)-tideLine
  box(root,0x53636b,px,(h-1.4)/2,z,.17,h+1.4,.17)
 }
 batch(root)
 return root
}
