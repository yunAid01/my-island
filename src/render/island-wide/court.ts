import * as T from 'three'
import {plazaBenches,plazaPlanters} from '../../world/plaza.ts'
import {atelierMesh} from '../atelier.ts'
import {railJoiner,turned} from '../island-rail/parts.ts'
import {batch,group} from '../toys.ts'

// What stands on the big square: slatted benches that look in over the court,
// and round stone planters full of flowers between them.
export function squareSeats(){
 const root=new T.Group(),k=railJoiner(431),beds=group(root);root.name='plaza-seats'
 for(const b of plazaBenches)k.within(b.x,.02,b.z,{ry:b.yaw},()=>{
  for(const s of [-1,1]){k.box(0x3f6f64,s*.78,.22,.02,.09,.44,.42);k.box(0x3f6f64,s*.78,.66,-.21,.08,.6,.07,{rx:-.16})}
  for(let i=0;i<4;i++)k.box(i%2?0xd99a5c:0xe2a96b,0,.47,-.14+i*.125,1.94,.06,.1,undefined,.03)
  for(let i=0;i<3;i++)k.box(i%2?0xd99a5c:0xe2a96b,0,.66+i*.14,-.2-i*.023,1.94,.1,.05,{rx:-.16},.03)
 })
 for(const [n,p] of plazaPlanters.entries()){
  turned(k,0xe6dcc8,p.x,0,p.z,[[0,0],[.86,0],[.9,.08],[.8,.16],[.84,.42],[.95,.46],[.95,.56],[.76,.56],[.74,.48],[0,.5]],28)
  for(let i=0;i<8;i++){
   const a=i*2.4,r=i?.2+.05*i:0,m=atelierMesh('posy');m.position.set(p.x+r*Math.cos(a),.46,p.z+r*Math.sin(a));m.rotation.y=a+n;m.scale.multiplyScalar(1.05+.15*Math.sin(i*3+n));beds.add(m)
  }
 }
 batch(beds);root.add(k.bake('plaza-seats'))
 return root
}
