import * as T from 'three'
import {rise,span} from '../../../world/harbor.ts'
import {fishMarketSite,heldFish} from '../../../world/fishing/market/fish-market.ts'
import {batch,box,group,shape} from '../../toys.ts'
import {grillFishModel} from './fish-grill.ts'
import {priceTag} from '../../retail-display.ts'
const ivory=0xefe1c5,stone=0xcbb696,blue=0x28749e,aqua=0x9bced6
function label(p:T.Group){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const ctx=c.getContext('2d')!
 ctx.fillStyle='#235e85';ctx.fillRect(0,0,512,128)
 ctx.strokeStyle='#e9d5aa';ctx.lineWidth=9;ctx.strokeRect(6,6,500,116)
 ctx.fillStyle='#fff9e6';ctx.font='bold 53px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('수산시장',256,65)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(2.7,.67),new T.MeshBasicMaterial({map}))
 sign.position.set(0,2.67,1.34);p.add(sign)
}
export function fishMarketView(home:T.Object3D){
 const {x,z}=fishMarketSite
 const root=group(home,x/span,0,z/span);root.scale.set(1/span,1/rise,1/span);root.name='fish-market'
 const p=group(root)
 box(p,stone,0,.08,0,5,.3,2.9)
 box(p,ivory,0,.25,0,4.86,.09,2.76)
 box(p,ivory,0,1.42,-1.3,4.76,2.55,.16)
 for(const s of [-1,1]){
  box(p,ivory,s*2.22,1.4,.7,.28,2.6,.3)
  box(p,ivory,s*2.22,1.4,-1.1,.28,2.6,.3)
  box(p,blue,s*2.25,.79,-.24,.12,.12,1.62)
  for(const z of [-.8,-.4,0,.4])box(p,blue,s*2.25,.49,z,.065,.62,.065)
 }
 for(let i=-4;i<=4;i++){
  const tile=box(p,i%2?ivory:blue,i*.54,2.73,-.03,.56,.14,2.89)
  tile.rotation.x=-.13
  box(p,i%2?ivory:blue,i*.54,2.42,1.41,.54,.36,.08)
 }
 for(let row=0;row<3;row++)for(let col=0;col<8;col++)
  box(p,stone,-2.04+col*.58+(row%2?.13:0),.52+row*.4,-1.2,.035,.025,.04)
 box(p,stone,0,.68,.38,3.86,.75,1.04)
 box(p,ivory,0,1.09,.38,4,.18,1.15)
 for(let i=-1;i<=1;i++){
  box(p,blue,i*1.23,1.2,.35,1.06,.17,.89)
  box(p,aqua,i*1.23,1.31,.35,.94,.06,.76)
  for(const s of [-1,1])box(p,ivory,i*1.23+s*.48,1.39,.35,.04,.14,.79)
  priceTag(p,i*1.23,1.24,.82)
 }
 const bucket=new T.CylinderGeometry(.3,.23,.43,16)
 for(const s of [-1,1]){
  shape(p,bucket,blue,s*1.86,.46,-.74)
  box(p,ivory,s*1.86,.69,-.74,.64,.065,.64)
 }
 batch(p,true);label(root)
 const display=group(root)
 const slots=[-1,0,1].map(i=>group(display,i*1.23,1.44,.37))
 let stamp=''
 return {tick(catches:ReturnType<typeof heldFish>){
  const list=catches.slice(0,3),next=list.map(f=>f.name).join('|')
  if(next===stamp)return
  stamp=next
  slots.forEach((slot,i)=>{
   slot.clear()
   const f=list[i]
   if(f){const model=grillFishModel(slot,f.color,false);model.rotation.y=.64}
  })
 }}
}
