import * as T from 'three'
import {type Skewer} from '../../../world/plaza/barbecue.ts'
import {grillFishModel} from '../../fishing/market/fish-grill.ts'
import {group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {oak,honey,cream,bolt,pi,block,bake,pitX,pitZ} from './wood.ts'

// Build each recipe around the bamboo axis. Three servings share one draw.
const curl=new T.TorusGeometry(.077,.043,7,12,1.48*pi)
const cap=new T.LatheGeometry([[0,0],[.096,0],[.107,.022],[.097,.055],[.068,.085],[.036,.099],[0,.103]]
 .map(([x,y])=>new T.Vector2(x,y)),12)
export function servings(id:Skewer['id']){
 const sk=new T.Group()
 if(id==='fish'){grillFishModel(sk).scale.setScalar(1.65)}else{
 block(sk,honey,0,0,.087,.052,.044,1.19)
 block(sk,oak,0,0,.698,.093,.093,.279)
 for(let k=-2;k<=2;k++){
  const bite=group(sk,0,0,k*.17)
  if(k%2){
   block(bite,0x71c63d,0,0,0,.221,.168,.097).rotation.z=k*.156
  }else if(id==='mushroom'){
   shape(bite,bolt,cream,0,0,-.048,.055,.103,.055).rotation.x=pi/2
   shape(bite,cap,0xc47533,0,0,-.005).rotation.x=pi/2
   for(const sign of [-1,1])for(const i of [-1,1])
    block(bite,0x864129,i*.028,sign*.093,.023,.012,.009,.043).rotation.y=.19
   shape(bite,bolt,0xffd692,0,0,-.006,.094,.016,.094).rotation.x=pi/2
  }else if(id==='shrimp'){
   shape(bite,curl,0xff7541,0,0,0,1,.93,1.65).rotation.x=pi/2
   for(const a of [.74,1.57,2.4,3.22]){
    const stripe=group(bite,.077*Math.cos(a),0,.072*Math.sin(a))
    stripe.rotation.y=-a
    block(stripe,0xffcf99,0,0,0,.078,.145,.021)
   }
   for(const s of [-1,1])
    carve('leaf',bite,0xed4a2c,.113,0,.03*s,.058,.038,.04).rotation.y=-s*.48
  }else{
   block(bite,0xe56942,0,0,0,.245,.198,.214)
   for(let i=-1;i<=1;i++){
    block(bite,0xfdae72,.063*i,.1,.019*i,.012,.006,.079).rotation.y=.47
    block(bite,0x96341b,.06*i,-.099,0,.021,.008,.151).rotation.y=.2
   }
   block(bite,0xffb869,0,.066,0,.254,.029,.219)
  }
 }
 }
 const source=bake(sk,id==='meat'?'skewers':id)
 const mesh=new T.InstancedMesh(source.geometry,source.material,id==='fish'?1:3)
 mesh.name=source.name
 mesh.castShadow=mesh.receiveShadow=true
 mesh.position.set(pitX,1.236,pitZ+.05)
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,0,.14),1.05)
 return mesh
}
