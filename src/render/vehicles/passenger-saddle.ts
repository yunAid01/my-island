import * as T from 'three'
import {capacity} from '../../world/vehicles/carpool.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import {box,group,shape,batch} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'

const seatHeight={bike:1.098,motorbike:1.176,car:1.284,tank:1.409,dragon:2.467}
const trim={bike:0xdd7946,motorbike:0xb94941,car:0x237694,tank:0x477752,dragon:0x87539e}
const steel=0xa4c6cf,cream=0xffedca,gold=0xffb530,leather=0x7d4034
const stud=new T.CylinderGeometry(1,1,1,12)
const tube=new T.CylinderGeometry(1,1,1,8)
type Point=[number,number,number]
function strut(root:T.Group,start:Point,end:Point,r:number,c:number){
 const a=new T.Vector3(...start),b=new T.Vector3(...end)
 const mid=a.clone().lerp(b,.5)
 const rod=shape(root,tube,c,mid.x,mid.y,mid.z,r,a.distanceTo(b),r)
 rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
}
/** The rear seat a passenger gets on each kind of vehicle. */
export function saddle(parent:T.Group,kind:Vehicle,seat:number){
 const root=group(parent),p=group(root)
 const side=seat===0?0:seat===1?-1:1
 const x=side*1.273,z=side?-1.153:-1.568,y=seatHeight[kind]
 const narrow=capacity(kind)===2
 root.position.set(x,y,z)
 const dye=trim[kind],base=kind==='dragon'?leather:steel
 // Tiered rear rack. Outer seats are staggered forward, with diagonal braces
 // to the original chassis and a padded rail at both hand contact points.
 for(const s of [-1,1]){
  const w=s*(narrow?.171:.259)
  strut(p,[w,-.173,-.211],[w-x*.785,-.366,-z-.592],.052,base)
  strut(p,[w,-.181,.164],[w-x*.823,-.634,-z-.678],.038,base)
  strut(p,[.27*s,-.136,.236],[.269*s,.232,.34],.029,base)
  shape(p,stud,gold,s*.393,-.148,-.102,.053,.044,.053).rotation.z=Math.PI/2
  box(p,leather,s*.303,-.249,.282,.218,.052,.312)
  strut(p,[.26*s,-.135,.231],[.304*s,-.254,.269],.027,base)
 }
 strut(p,[-.365,.237,.341],[.365,.237,.341],.034,leather)
 box(p,dye,0,-.167,0,.789,.154,.681)
 box(p,0xc76a3b,0,-.059,0,.706,.105,.529)
 box(p,dye,0,.046,-.298,.754,.417,.134).rotation.x=-.124
 box(p,cream,0,.096,-.382,.511,.076,.025)
 for(const s of [-1,1])box(p,0xfc7652,s*.284,-.181,-.35,.102,.064,.029)
 if(kind==='dragon')for(const s of [-1,1])carve('wing',p,gold,s*.373,.146,-.269,.126,.213,.04).rotation.z=-s*.514
 batch(p)
 return root
}
