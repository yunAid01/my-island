import * as T from 'three'
import {cottage} from '../../render/plaza/village.ts'
import {wallSign} from '../../render/shops/shop-room.ts'
import {span,rise,walkingGround} from '../../world/travel/journey.ts'
import type {worldHousePlan} from '../../world/residents/club/world-roster.ts'
type Plan=NonNullable<ReturnType<typeof worldHousePlan>>
const names:Record<string,string>={jiwon:'윤꾸익',yejin:'박꾸익',taeyoung:'태영',beomjin:'범진',seoyeon:'서연',hyoseon:'효선',hyerin:'혜린',kyungmin:'경민',jinju:'진주'}
// First two cottages are already in homeScene. Only add their matching labels.
// Other lots use the same cottage scale/material, not a second legacy village.
export function accountPreviewHouses(home:T.Object3D){
 const roots=new Map<number,T.Group>()
 function clear(){roots.forEach(g=>g.visible=false)}
 function show(plan:Plan){
  clear()
  for(const p of plan){
   let g=roots.get(p.lot)
   if(!g){
    g=new T.Group();g.name='account-home-'+p.ownerAccountId
    g.userData={lot:p.lot,role:p.admissionRole}
    const y=walkingGround('home',0,p.home.door.x,p.home.door.z)??0
    g.position.set(p.home.x/span,y/rise,p.home.z/span)
    g.scale.set(.38,.66,.38);home.add(g)
    const cabin=p.lot>=2?cottage(g,0,0,[0,0,0xe8a8b8,0x80bf8b,0xc79c55][p.lot],undefined,p.lot):g
    cabin.rotation.y=p.lot===4?0:p.home.x<0?.16:-.16
    wallSign(cabin,names[p.ownerAccountId]+'네',1.12,.25,0,2.14,1.58,['#fff4db','#8a5c2c','#5b3921'])
    roots.set(p.lot,g)
   }
   g.visible=true
  }
 }
 return {show,clear,roots}
}
