import * as T from 'three'
import {span,rise} from '../../world/harbor/harbor.ts'
import {mileageShopSite} from '../../world/shops/mileage-shop.ts'
import {group} from '../pets/toys.ts'
import {joiner,slope} from '../parts/house-kit.ts'
import {wallSign} from './shop-room.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {productModel} from '../market-square/product-model.ts'
import {contactShade} from '../sky/daylight.ts'

// Reuse the real shop goods, including the existing Blender tools, rather
// than paint fake merchandise on the front. The bounding box plants each
// piece on its shelf even when its hand pivot is far from its base.
function display(root:T.Group,model:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,yaw=-.15){
 model.rotation.y=yaw
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3())
 const scale=Math.min(w/size.x,h/size.y,d/size.z)
 model.scale.multiplyScalar(scale)
 const placed=new T.Box3().setFromObject(model),middle=placed.getCenter(new T.Vector3())
 model.position.set(x-middle.x,y-placed.min.y,z-middle.z);root.add(model)
}
export function market(home:T.Scene){
 const {x,z}=mileageShopSite,root=group(home,x/span,0,z/span)
 root.scale.set(1/span,1/rise,1/span);root.name='mileage-shop'
 const k=joiner(624),wood=0xa16643,trim=0xe4cb9c,milk=0xffedca,green=0x347e69
 // A low stone plinth, timber corner posts and matching concealed rear joinery.
 k.stones(0xcfbd9a,0,0,0,2.89,.19,2.12,1,.42,0x776959)
 k.box(milk,0,1.37,-.92,2.55,2.28,.13)
 for(let i=-4;i<=4;i++)k.box(green,i*.28,1.37,-.83,.052,2.26,.04)
 for(const s of [-1,1]){
  for(const side of [-.86,.74]){
   k.box(wood,s*1.25,1.36,side,.18,2.36,.18)
   k.box(trim,s*1.25,.25,side,.24,.12,.24)
   k.box(wood,s*1.25,2.36,side,.22,.12,.22)
  }
  k.box(milk,s*1.25,.66,-.13,.13,.94,1.56)
  k.box(green,s*1.25,1.17,-.13,.19,.09,1.6)
  k.box(wood,s*1.25,2.35,-.08,.18,.19,1.81)
  k.box(wood,s*1.1,2.18,.75,.095,.35,.1,{rz:s*.62})
 }
 k.box(wood,0,2.38,.78,2.74,.22,.19)
 k.box(wood,0,2.38,-.9,2.74,.22,.19)
 // Supported green shingle canopy, with a scalloped cream front apron.
 k.gable({line:slope(1.13,.73,5,.28),y:2.5,half:1.44,fill:milk,wall:1.29,trim:wood,colors:[0x3a9278,0x317a67,0x4a9c7b],tile:'round',step:.28,turn:true})
 k.valance([green,milk],0,2.49,1.08,2.86,12,.19)
 // Counter's front boards, brass drawer pulls, stone footrail.
 k.box(wood,0,.71,.66,2.52,1.03,.54)
 k.box(trim,0,1.255,.66,2.72,.14,.68)
 for(let j=-3;j<=3;j++){
  k.box(j%2?0xb88755:0xbd915e,j*.345,.73,.95,.30,.88,.045)
  k.box(green,j*.345,.94,.982,.26,.33,.035)
  k.box(0xe7bc61,j*.345,.97,1.012,.09,.035,.035)
 }
 k.box(wood,0,.24,.987,2.56,.12,.075)
 // The shelves are bolted to the rear uprights; each merchandise row has
 // a real ledge and lip. Leave the open central view to the wooden counter.
 for(const s of [-1,1])k.box(wood,s*1.15,1.27,-.53,.1,2.1,.42)
 for(const y of [.59,1.26,1.94]){
  k.box(trim,0,y,-.53,2.28,.12,.51)
  k.box(wood,0,y-.018,-.25,2.3,.1,.065)
 }
 // A pair of genuine seed packet shapes and tool samples, anchored to their ledges.
 for(const [i,px] of [-.81,-.27,.27,.81].entries()){
  const product=productModel('seed-'+i)
  if(product)display(root,product.model,px,2.0,-.52,.39,.34,.31)
 }
 const rearAxe=atelierMesh('axe');rearAxe.rotation.x=-Math.PI/2
 display(root,rearAxe,-.67,1.32,-.53,.47,.50,.34)
 display(root,atelierMesh('can'),.66,1.32,-.53,.64,.48,.36,1.35)
 for(const px of [-.77,0,.77])k.crate(wood,px,.65,-.54,.36)
 // A seed basket and twine-wrapped sack complete the display without obstructing
 // the service walkway. Both stand on the counter, never floating in the air.
 k.crate(0xbd925f,-.85,1.33,.65,.31,.08)
 display(root,atelierMesh('packet'),-.85,1.63,.65,.2,.17,.18)
 display(root,atelierMesh('can'),.87,1.33,.65,.48,.31,.36,1.35)
 const sample=atelierMesh('axe')
 display(root,sample,0,1.33,.68,.7,.23,.32,1.4)
 // Two small lanterns physically hang from brackets on the front posts.
 for(const s of [-1,1]){
  k.box(wood,s*1.24,2.25,.94,.06,.06,.34)
  k.pole(0x514a40,s*1.24,2.17,1.1,.015,.16)
  k.cone(0x514a40,s*1.24,2.08,1.1,.105,.11)
  k.pole(0xffdf94,s*1.24,1.96,1.1,.075,.18)
  k.pole(0x514a40,s*1.24,1.855,1.1,.09,.03)
 }
 // A roof-mounted sign stays readable from the actual elevated game camera.
 for(const sx of [-.68,.68]){k.box(wood,sx,2.67,.95,.08,.37,.08,{rx:-.4});k.box(wood,sx,2.54,.93,.07,.07,.34)}
 k.box(wood,0,2.79,1.11,1.78,.43,.085)
 root.add(k.bake('mileage-shop-paint'))
 wallSign(root,'꾸익 상점',1.69,.36,0,2.79,1.158,['#fff1ce','#3b906f','#2b604d'])
 wallSign(root,'씨앗 · 도구',1.02,.24,0,.54,1.019,['#fff1ce','#9d7049','#664933'])
 contactShade(root,2.85)()
 return root
}
