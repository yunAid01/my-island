import * as T from 'three'
import {setsStart} from '../../world/furniture/furniture-sets.ts'
import {applianceModel} from '../homes/appliances.ts'
import type {YardKind} from '../../world/homes/yard.ts'
import {isBarrel,type DecorKind} from '../../world/plaza/village-decor.ts'
import {isFlower,type FlowerKind} from '../../world/nature/flower-decor.ts'
import {fireRing} from '../homes/fire-ring.ts'
import {flowerModel} from '../flowers/flower-models.ts'
import {barrelPhoto,photograph} from '../gifts/barrel-photo.ts'
import {latePicture} from './late-picture.ts'

// Order of the photographed props. Furniture follows in catalogue order.
export const propKinds:readonly YardKind[]=['bench','bloom','post','mill','table','light','fir','snowman','gifts','cane','wreath','brazier']
// The sheet holds the first 37 pieces; later ones are photographed live.
const count=propKinds.length+setsStart
let ready=false
// The picture is one shared style rule; every icon only chooses its own frame.
function develop(){
 if(ready||typeof document==='undefined')return
 ready=true
 const style=document.createElement('style')
 style.textContent='svg.propPhoto{background-repeat:no-repeat;background-size:'+count*100+'% 100%}'
 document.head.append(style)
 latePicture('svg.propPhoto',async()=>(await import('./prop-atlas.ts')).propAtlas)
}
function frame(i:number){
 develop()
 return '<svg class="propPhoto" viewBox="0 0 48 48" aria-hidden="true" style="background-position:'+(i/(count-1)*100).toFixed(4)+'% 0"></svg>'
}
// Newer pieces are photographed on the spot from their models, once each.
const taken=new Map<string,string>()
export function livePhoto(key:string,model:()=>T.Object3D){
 let photo=taken.get(key)
 if(!photo&&typeof document!=='undefined'){const m=model();m.rotation.y=-.3;if(m.getObjectByProperty('isMesh',true))taken.set(key,photo=photograph(m))}
 return '<svg viewBox="0 0 48 48" aria-hidden="true" data-photo="'+key+'"'+(photo?' style="background:url('+photo+') center/contain no-repeat"':'')+'></svg>'
}
const flowerPhoto=(kind:FlowerKind)=>livePhoto(kind,()=>flowerModel(kind))
export const propPhoto=(kind:DecorKind)=>isBarrel(kind)?barrelPhoto(kind):isFlower(kind)?flowerPhoto(kind):kind==='brazier'?livePhoto(kind,()=>new T.Group().add(fireRing())):frame(propKinds.indexOf(kind))
export const furniturePhoto=(index:number)=>index<setsStart?frame(propKinds.length+index):livePhoto('furniture-'+index,()=>applianceModel(new T.Group(),index))
