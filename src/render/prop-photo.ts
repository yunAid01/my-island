import {furnishings} from '../world/furniture.ts'
import type {YardKind} from '../world/yard.ts'
import {isBarrel,type DecorKind} from '../world/village-decor.ts'
import {barrelPhoto} from './gifts/barrel-photo.ts'
import {propAtlas} from './prop-atlas.ts'

// Order of the photographed props. Furniture follows in catalogue order.
export const propKinds:readonly YardKind[]=['bench','bloom','post','mill','table','light','fir','snowman','gifts','cane','wreath','brazier']
const count=propKinds.length+furnishings.length
let ready=false
// The picture is one shared style rule; every icon only chooses its own frame.
function develop(){
 if(ready||typeof document==='undefined')return
 ready=true
 const style=document.createElement('style')
 style.textContent='svg.propPhoto{background-image:url("'+propAtlas+'");background-repeat:no-repeat;background-size:'+count*100+'% 100%}'
 document.head.append(style)
}
function frame(i:number){
 develop()
 return '<svg class="propPhoto" viewBox="0 0 48 48" aria-hidden="true" style="background-position:'+(i/(count-1)*100).toFixed(4)+'% 0"></svg>'
}
export const propPhoto=(kind:DecorKind)=>isBarrel(kind)?barrelPhoto(kind):frame(propKinds.indexOf(kind))
export const furniturePhoto=(index:number)=>frame(propKinds.length+index)
