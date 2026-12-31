import * as T from 'three'
import type { WatercraftKit } from '../../world/boats/watercraft.js'
import { watercraftSite } from '../../world/boats/watercraft-site.ts'
import { waterparkCabin,waterparkDeck } from '../../world/waterpark/waterpark.ts'
import { span,rise } from '../../world/harbor/harbor.ts'
import { group,box,shape,batch } from '../pets/toys.ts'
type Wallet={miles:number,watercraft?:WatercraftKit}
type Host={
 state:()=>Wallet,save:()=>boolean,saveVariant?:()=>boolean,locked:()=>boolean,reset:()=>void,notice:(text:string)=>void,
 canLaunch:()=>boolean,role:()=>number,leave?:()=>void,goHome:()=>void
}
const desc={raft:'노를 저어 천천히 바다를 한 바퀴',banana:'견인선에 이어진 통통 튀는 물놀이 보트',motorboat:'빠른 가속과 기민한 조종',yacht:'넓은 선실과 갑판, 가장 빠른 바다 산책'}
const miles=(n:number)=>n.toLocaleString('ko-KR')+'마일'

// A small, original boat-club sign mounted on the actual cabin front.
// No new obstruction or shore walk tile is introduced.
export function watercraftSign(home:T.Object3D){
 const root=group(home,watercraftSite.x/span,(waterparkDeck.y+.9)/rise,(waterparkCabin.back-.08)/span)
 root.scale.set(1/span,1/rise,1/span);root.rotation.y=Math.PI
 root.name='watercraft-club'
 box(root,0xe7c993,0,1.22,0,1.25,.72,.16)
 box(root,0x207c83,0,1.22,.095,1.13,.60,.03)
 box(root,0xfff5d8,0,1.07,.117,.72,.09,.027)
 box(root,0xffdb70,-.06,1.27,.12,.055,.34,.027)
 const sail=shape(root,new T.ConeGeometry(.17,.29,3),0xfff7df,.11,1.29,.13,1,1,.15)
 sail.rotation.z=-.35
 batch(root);return root
}

export {desc,miles}
export type {Wallet,Host}
