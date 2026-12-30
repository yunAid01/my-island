import * as T from 'three'
import {botanicalPlant} from '../construction-prototype/botany.ts'
import type {PlantedGarden} from './garden-interior-control.ts'
export function gardenInteriorPlants(parent:T.Object3D,stock:()=>readonly PlantedGarden[]){
 const root=new T.Group();root.name='native-botanical-plantings';parent.add(root)
 const models=new Map<string,{model:T.Group,stage:string}>()
 return ()=>{
  const plants=stock(),ids=new Set(plants.map(p=>p.id))
  for(const [id,item] of models)if(!ids.has(id)){item.model.removeFromParent();models.delete(id)}
  for(const p of plants){const old=models.get(p.id);if(old?.stage===p.stage)continue;old?.model.removeFromParent()
   const model=botanicalPlant(root,p.species,p.stage);model.scale.setScalar(.55);model.updateMatrixWorld(true);const bottom=new T.Box3().setFromObject(model).min.y
   model.position.set(p.x,.025-bottom,p.z);model.name='garden-specimen-'+p.id;model.userData.species=p.species;model.userData.owner=p.owner;models.set(p.id,{model,stage:p.stage})
  }
 }
}