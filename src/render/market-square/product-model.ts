import * as T from 'three'
import {pickedProduce} from '../farming/crops.ts'
import {flowerModel} from '../flowers/flower-models.ts'
import {joiner} from '../parts/house-kit.ts'
import {isFlower} from '../../world/nature/flower-decor.ts'
import {fruitTrees} from '../../world/shops/provisions.ts'
import {marketOffers} from '../../world/shops/market-trade.ts'

type Offer=ReturnType<typeof marketOffers>[number]
export const productKey=(id:string)=>id.replace(/^(crop|fruit)-(buy|sell)-/,'$1-')
export function productGroups(offers:Offer[]){
 const cards=new Map<string,Offer[]>()
 for(const offer of offers){
  const key=productKey(offer.id),existing=cards.get(key)
  if(existing)existing.push(offer)
  else cards.set(key,[offer])
 }
 return [...cards].map(([key,offers])=>({key,offers}))
}
export function productModel(key:string){
 const model=new T.Group(),owned:T.BufferGeometry[]=[]
 const index=Number(key.split('-').at(-1))
 if(key.startsWith('flower-')){
  const kind=key.slice(7)
  if(!isFlower(kind))return
  const flower=flowerModel(kind)
  flower.traverse(node=>{if(node instanceof T.Mesh)owned.push(node.geometry)})
  model.add(flower)
 }else if(Number.isInteger(index)&&index>=0){
  if(key.startsWith('seed-')&&index<4){
   // Folded paper sachet with a raised miniature of its actual crop.
   const k=joiner(198+index),color=[0xeaa152,0xe77d66,0xe6b34e,0xc9b678][index]!
   k.box(0xf5e6c5,0,0,0,.62,.82,.13)
   k.box(color,0,.32,.072,.61,.13,.025)
   k.box(color,0,-.31,.072,.61,.075,.025)
   k.box(0xd0ad7d,0,.39,-.045,.54,.045,.07)
   const packet=k.bake('seed-packet');owned.push(packet.geometry);model.add(packet)
   const emblem=new T.Group();pickedProduce(emblem,index)
   emblem.scale.setScalar(.78);emblem.position.set(0,-.02,.14);model.add(emblem)
  }else if(key.startsWith('crop-')&&index<4)pickedProduce(model,index)
  else if(key.startsWith('fruit-')&&fruitTrees[index])pickedProduce(model,index+4)
  else return
 }else return
 return {model,dispose(){for(const geometry of owned)geometry.dispose()}}
}
