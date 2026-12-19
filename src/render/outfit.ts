import * as T from 'three'
import {oval,box,group,shape} from './toys.ts'
import type {Region} from '../world/terrain.ts'

const gold=0xffc859,white=0xfff9de
const loop=new T.TorusGeometry(1,.068,8,36)
const gem=new T.ConeGeometry(1,1,8)
const palette={ice:0x5489ce,lava:0xb13624,sky:0x287e99,amazon:0x3d855c,deep:0x16568a,desert:0xc15538,squirrel:0xab6635,home:0xffffff}
export function outfit(actor:T.Group,id:Region,i:number){
 const coat=group(actor)
 if(id==='home')return coat
 const c=palette[id],trim=i?0xff989a:gold
 oval(coat,c,0,.608,0,.474,.433,.402)
 oval(coat,trim,0,.854,0,.54,.131,.444)
 oval(coat,gold,0,.638,.408,.067)
 box(coat,c,0,.61,-.402,.62,.59,.23)
 for(const s of [-1,1])oval(coat,c,.422*s,.694,0,.149,.178,.168)
 if(id==='deep'){
  const glass=new T.Mesh(new T.SphereGeometry(.94,28,20),new T.MeshPhongMaterial({color:0x87faff,transparent:true,opacity:.14,depthWrite:false}))
  glass.position.y=1.424;coat.add(glass)
  shape(coat,loop,gold,0,1.41,.24,.912,.902,.92)
  for(const s of [-1,1])oval(coat,trim,s*.885,1.4,0,.16,.233,.225)
  box(coat,gold,0,2.284,0,.33,.17,.244)
  oval(coat,white,0,2.278,.127,.11)
 }else if(id==='ice'){
  oval(coat,c,0,1.926,-.116,.796,.447,.73)
  oval(coat,white,0,1.899,-.089,.85,.151,.766)
  oval(coat,trim,0,2.4,-.12,.219)
  for(const s of [-1,1])oval(coat,white,.774*s,1.42,0,.188,.282,.264)
  box(coat,trim,.296,.648,.323,.195,.427,.102).rotation.z=.22
 }else if(id==='sky'){
  oval(coat,white,0,2.044,-.083,.829,.309,.74)
  oval(coat,c,0,1.959,.448,.615,.092,.457)
  oval(coat,gold,0,2.076,.647,.135)
 }else if(id==='lava'){
  oval(coat,0x4a3947,0,1.94,-.108,.82,.412,.746)
  for(const s of [-1,1]){
   shape(coat,gem,gold,s*.586,2.189,-.12,.165,.631,.163).rotation.z=-s*.45
   oval(coat,trim,s*.257,1.963,.576,.243,.17,.086)
   oval(coat,0x423950,s*.257,1.963,.63,.188,.127,.064)
  }
 }else if(id==='amazon'){
  oval(coat,0xe5b666,0,1.909,-.09,1.021,.104,.917)
  oval(coat,0xf7d595,0,2.001,-.09,.72,.34,.667)
  oval(coat,c,0,1.982,-.09,.763,.098,.707)
  oval(coat,0x67bd4b,.48,2.199,.469,.169,.354,.077).rotation.z=-.72
 }else if(id==='desert'){
  for(let j=0;j<3;j++)oval(coat,j===1?trim:white,0,1.88+.164*j,-.103,.847-.061*j,.201,.746-j*.041)
  oval(coat,0x47bac2,0,2.03,.642,.141,.17,.091)
 }else{
  oval(coat,c,0,1.997,-.096,.815,.381,.727)
  oval(coat,0x73432c,0,2.274,-.094,.669,.236,.616)
  box(coat,0x724027,0,2.496,-.096,.102,.27,.09).rotation.z=-.29
  for(const s of [-1,1])oval(coat,trim,.579*s,2.163,-.09,.181,.29,.14)
 }
 return coat
}
