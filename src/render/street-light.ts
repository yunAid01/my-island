import * as T from 'three'
import {streetCorner,streetLight} from '../world/high-street.ts'
import {span,rise} from '../world/harbor.ts'
import {group,shape,box,batch} from './toys.ts'

export function streetLamp(home:T.Scene){
 const root=group(home,streetCorner.x/span,0,streetCorner.z/span)
 root.name='새잎 가로등'
 root.scale.set(1/span,1/rise,1/span)
 const metal=group(root),pine=0x24504a,gold=0xdca357
 function collar(y:number,r:number,base:number,h:number,color=gold,sides=8){
  return shape(metal,new T.CylinderGeometry(r,base,h,sides),color,0,y,0)
 }
 collar(.11,.31,.36,.22,0xbd9570)
 collar(.34,.156,.26,.26,pine)
 collar(.49,.165,.16,.065)
 collar(1.58,.074,.129,2.17,pine)
 collar(2.36,.105,.1,.07)
 collar(2.56,.315,.11,.26,pine,6)
 collar(2.705,.348,.326,.054,gold,6)
 const glass=new T.Mesh(new T.CylinderGeometry(.398,.292,.749,6),
  new T.MeshStandardMaterial({color:0xffde99,emissive:0xffb844,roughness:.36}))
 glass.position.y=3.092
 root.add(glass)
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3,post=group(metal)
  post.rotation.y=a
  box(post,pine,0,3.09,.347,.046,.793,.046).rotation.x=.135
  box(post,gold,0,3.26,.375,.067,.081,.066).rotation.z=.785
 }
 collar(3.495,.482,.454,.079,gold,6)
 collar(3.666,.097,.527,.295,pine,6)
 collar(3.843,.078,.114,.104)
 collar(3.958,.009,.085,.162,pine,6)
 const leaf=new T.Shape()
 leaf.moveTo(0,0);leaf.quadraticCurveTo(.13,.24,.38,.21)
 leaf.quadraticCurveTo(.28,-.018,0,0)
 shape(metal,new T.ExtrudeGeometry(leaf,{depth:.034,bevelEnabled:false}),gold,0,3.93,0)
 batch(metal)
 const pool=new T.PointLight(0xffbf62,0,6.8,1.75)
 pool.position.set(-.12,2.78,.05)
 root.add(pool)
 return (now:number)=>{
  const level=streetLight(now)
  glass.material.emissiveIntensity=.05+level*1.92
  pool.visible=level>0
  pool.intensity=level*17
 }
}
