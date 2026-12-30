import * as T from 'three'
import {shopCrew,shopGreeting,type ShopCrewKey} from '../../world/shops/shop-crew.ts'
import {animalFigure,sculptAhead} from './animal-crew.ts'
import {group} from '../pets/toys.ts'

const visits=new Map<ShopCrewKey,number>()
export function visitShop(key:ShopCrewKey){
 const n=visits.get(key)??0
 visits.set(key,n+1)
 return shopGreeting(key,n)
}
// Only interior scenes own a keeper. Outdoor paths remain clear.
export function keeperFigure(parent:T.Object3D,key:ShopCrewKey){
 return animalFigure(parent,shopCrew[key].animal)
}
export function indoorShopKeeper(parent:T.Object3D,key:ShopCrewKey){
 const anchor=group(parent)
 anchor.name='indoor-shop-keeper-'+key
 keeperFigure(anchor,key)
 return anchor
}

type Entry={x:number,z:number,animal:Parameters<typeof sculptAhead>[0]}
// Prepare just one part each frame near an entrance. No second copy in the street.
export function prepareKeepers(shops:readonly Entry[]=Object.values(shopCrew),prepare=sculptAhead){
 const pending=[...shops]
 function tick(_t:number,p:{x:number,z:number}){
  for(let i=0;i<pending.length;i++){
   const shop=pending[i]!
   if(Math.hypot(p.x-shop.x,p.z-shop.z)>=27)continue
   if(prepare(shop.animal))pending.splice(i,1)
   break
  }
 }
 return {tick}
}
