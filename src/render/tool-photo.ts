import {order} from '../world/bag.ts'
import type {Tool} from '../world/equipment.ts'
import {toolAtlas} from './tool-atlas.ts'

let ready=false
// A photograph of the real held tool. One shared rule carries the picture.
export function toolPhoto(id:Tool){
 if(!ready){
  ready=true
  const style=document.createElement('style')
  style.textContent='.toolSprite{display:block;background:url("'+toolAtlas+'") no-repeat;background-size:'+order.length*100+'% 100%}'
  document.head.append(style)
 }
 const icon=document.createElement('i')
 icon.className='toolSprite'
 icon.style.backgroundPosition=Math.max(0,order.indexOf(id as typeof order[number]))/(order.length-1)*100+'% 0'
 return icon
}

// Tackle, photographed the same way, in the order of the shop's catalogues.
export const gearPhotos={rod:7,reel:4,line:4,float:4,bait:4,net:4} as const
const gearCount=Object.values(gearPhotos).reduce((a,b)=>a+b,0)
let tackleReady=false
export function gearPhoto(kind:keyof typeof gearPhotos,index:number){
 if(!tackleReady){
  tackleReady=true
  const style=document.createElement('style')
  style.textContent='.gearSprite{display:block;flex:none;width:52px;height:52px;background:var(--gearPhotos) no-repeat;background-size:'+gearCount*100+'% 100%}'
  document.head.append(style)
  // Only the shops need this strip, so it does not hold up the start.
  import('./gear-atlas.ts').then(({gearAtlas})=>{style.textContent+=':root{--gearPhotos:url("'+gearAtlas+'")}'}).catch(()=>{tackleReady=false})
 }
 let at=index
 for(const key of Object.keys(gearPhotos) as (keyof typeof gearPhotos)[]){if(key===kind)break;at+=gearPhotos[key]}
 const icon=document.createElement('i')
 icon.className='gearSprite'
 icon.style.backgroundPosition=at/(gearCount-1)*100+'% 0'
 return icon
}
