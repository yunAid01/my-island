import * as T from 'three'
import {aquariumSites,type AquariumPlacement} from '../../world/fishing/aquarium/aquarium-accessories.ts'
import {furnitureModel} from '../furniture/furniture.ts'
export function aquariumAccessoryModels(parent:T.Object3D,stock:()=>readonly AquariumPlacement[]){
 const root=new T.Group();root.name='aquarium-owner-accessories';parent.add(root)
 const cached=new Map<number,T.Group>();let previous=''
 return ()=>{
  const list=stock(),signature=JSON.stringify(list);if(signature===previous)return;previous=signature
  cached.forEach(m=>m.visible=false)
  for(const [index,site] of list){let model=cached.get(index);if(!model){model=furnitureModel(root,index);cached.set(index,model)}
   const [x,z]=aquariumSites[site]!;model.position.set(0,0,0);model.scale.setScalar(.65);model.updateMatrixWorld(true);const bottom=new T.Box3().setFromObject(model).min.y;model.position.set(x,.14-bottom,z);model.visible=true;model.name='aquarium-owner-style-'+index
  }
 }
}