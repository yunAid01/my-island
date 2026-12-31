import {nativeVariant} from '../garage/native-variant.ts'
import {isLocalLand,transportEnabled} from '../../world/vehicles/local-transport.ts'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {carFront} from '../garage/car-front.ts'
import {bakePaint} from '../parts/bake-paint.ts'
import {garageCenter} from '../../world/vehicles/village-garage.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import {span,rise} from '../../world/travel/journey.ts'
import {landVehicle} from './land-vehicles.ts'
import {kingDragon} from '../monsters/king-dragon.ts'
import {group,shape} from '../pets/toys.ts'
import {cut,sides} from './transport.ts'

import {glassDoors,nameBoard,showroomHall,stageOut,stageTop,turntable} from '../garage/showroom.ts'
import {displayedGarageArt} from '../garage/art-choice.ts'
import {previewVehicle,type PreviewVehicleId} from '../../world/garage-preview/catalog.ts'
import {buildPreviewVehicle} from '../garage/preview-vehicle.ts'
const ink=0x243748,cream=0xffefc4,brass=0xffb739
const flat=new T.BoxGeometry(),edge=new RoundedBoxGeometry(1,1,1,1,.09)
const gem=new T.IcosahedronGeometry(1,1)
const hoop=new T.TorusGeometry(1,.17,8,32)
const pi=Math.PI
function block(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,Math.min(w,h,d)<.09?flat:edge,c,x,y,z,w,h,d)
}
// Bake stationary painted parts by finish, keeping the doors and vehicle rig independent.
function painted(g:T.Group,name:string,lit=false){
 g.updateMatrixWorld()
 const mat=lit?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.68})
 const mesh=new T.Mesh(bakePaint(g),mat)
 mesh.name=name
 mesh.castShadow=mesh.receiveShadow=!lit
 return mesh
}

function badge(g:T.Group){
 const sign=group(g,0,3.44,2.06)
 block(sign,brass,0,0,0,3.82,1.055,.243)
 block(sign,ink,0,0,.102,3.693,.927,.154)
 // Wheel, axle and two swept wings.
 const hub=group(sign,-1.36,0,.216);hub.scale.set(.66,.8,1)
 shape(hub,hoop,cream,0,0,0,.314,.314,.4)
 for(let k=0;k<6;k++)block(hub,brass,0,0,.006,.038,.514,.034).rotation.z=k*pi/6
 shape(hub,gem,brass,0,0,.049,.102,.102,.067)
 for(const s of sides){
  const wing=group(hub)
  if(s<0)wing.rotation.y=pi
  for(let i=0;i<3;i++)cut(wing,cream,[[.408,.21],[.83-i*.089,.267],[.747-i*.086,.157],[.418,.135]],.056,.009,0,-i*.142)
 }
}

type Fleet={garage?:Vehicle[]}
export function villageGarage(home:T.Scene){
 const {x,z}=garageCenter
 const root=group(home,x/span,0,z/span)
 root.scale.set(1/span,1/rise,1/span)
 root.name='village-garage'
 const light=new T.Group(),sign=new T.Group(),name=nameBoard('탈것 판매장',2.6,.72)
 badge(sign);name.position.set(.5,3.44,2.242)
 for(const x of [-1.5,0,1.5])block(light,0xffecaf,x,2.6,.2,.7,.05,.2)
 const face=carFront(light,'garage-car')
 root.add(showroomHall(),face,painted(light,'garage-lights',true),painted(sign,'garage-sign'),name)
 const slide=glassDoors(root)
 slide(0)
 const stage=group(root,0,.165,0),display=group(stage,0,stageTop-.165,0)
 stage.add(turntable())
 stage.visible=false
 display.name='garage-display'
 const models=new Map<Vehicle,ReturnType<typeof landVehicle>|ReturnType<typeof kingDragon>>()
 let visible:string|undefined
 const artModels=new Map<PreviewVehicleId,ReturnType<typeof buildPreviewVehicle>>()
 function artExhibit(id:PreviewVehicleId,t:number,local:boolean){
  let model=artModels.get(id)
  if(!model){
   const v=previewVehicle(id);if(!v)return
   if(local&&isLocalLand(id)){const native=nativeVariant(id);model={root:native.root,move:(t,d,s)=>native.move(t,d,s)}}else model=buildPreviewVehicle(v);model.root.updateMatrixWorld(true)
   const bounds=new T.Box3().setFromObject(model.root),size=bounds.getSize(new T.Vector3())
   const scale=Math.min(1,2.20/size.y,2.72/Math.hypot(size.x,size.z))
   model.root.scale.setScalar(scale);model.root.position.y=-Math.min(0,bounds.min.y*scale)
   model.root.rotation.y=1.129;artModels.set(id,model)
  }
  if(visible!=='art-'+id){display.clear();display.add(model.root);visible='art-'+id}
  model.move(t,0,0,false)
 }
 function exhibit(id:Vehicle){
  let model=models.get(id)
  if(!model){
   model=id==='dragon'?kingDragon():landVehicle(id)
   model.root.scale.setScalar(id==='dragon'?.367:id==='tank'?.721:id==='car'?.837:1)
   model.root.rotation.y=1.129
   models.set(id,model)
  }
  if(id!==visible){
   display.clear()
   display.add(model.root)
   visible=id
  }
  return model
 }
 let last=0,travel=0
 function tick(t:number,player:{x:number,z:number},fleet:Fleet,riding?:Vehicle,preview?:Vehicle){
  const dt=T.MathUtils.clamp(t-last,0,.12)
  last=t
  const front=player.z-z
  const near=Math.abs(player.x-x)<5.26&&front>1.9&&front<7.46
  const next=T.MathUtils.clamp(travel+(near?dt:-dt)/1.26,0,1)
  if(next!==travel){
   travel=next
   slide(T.MathUtils.smoothstep(travel,0,.676))
   stage.position.z=stageOut*T.MathUtils.smoothstep(travel,.677,1)
  }
  // The glass lets passers-by see it; from further off nobody can make it out.
  stage.visible=Math.hypot(player.x-x,player.z-z)<34
  if(!stage.visible)return
  stage.rotation.y=(stage.rotation.y+dt*.3)%(pi*2)
  const owned=fleet.garage
  const parked=owned?.at(-1)===riding?owned?.at(-2):owned?.at(-1)
  const selected=displayedGarageArt()
  if(selected&&!preview){artExhibit(selected,t,transportEnabled(fleet as import('../../world/vehicles/local-transport.ts').Wallet));return}
  const id=preview??parked??'bike'
  const model=exhibit(id)
  model.move(t,0,0)
 }
 return {root,tick}
}
