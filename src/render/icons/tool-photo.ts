import {order} from '../../world/wardrobe/bag.ts'
import type {Tool} from '../../world/forge/equipment.ts'
import {fetchSheet,sheet} from './sheets.ts'
import {latePicture} from './late-picture.ts'

let ready=false
// A photograph of the real held tool. One shared rule carries the picture.
export function toolPhoto(id:Tool){
 if(!ready){
  ready=true
  const style=document.createElement('style')
  style.textContent='.toolSprite{display:block;background:'+sheet('tools')+' no-repeat;background-size:'+order.length*100+'% 100%}'
  document.head.append(style);fetchSheet('tools')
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
 if(kind==='rod'&&index===gearPhotos.rod){
  const icon=document.createElement('i')
  icon.style.cssText='display:block;flex:none;width:52px;height:52px'
  icon.innerHTML='<svg viewBox="0 0 52 52" xmlns="http://www.w3.org/2000/svg"><path d="M9 44L43 7" stroke="#462b33" stroke-width="4" stroke-linecap="round"/><path d="M24 28L43 7" stroke="#f4773c" stroke-width="2" stroke-linecap="round"/><path d="M12 42L20 32" stroke="#b86642" stroke-width="6" stroke-linecap="round"/><circle cx="18" cy="38" r="5" fill="#6b3740" stroke="#f2b871" stroke-width="2"/><path d="M43 7Q48 29 37 43" fill="none" stroke="#e6d9c0"/><path d="M35 42v5" stroke="#ff7136" stroke-width="3" stroke-linecap="round"/></svg>'
  return icon
 }
 if(!tackleReady){
  tackleReady=true
  const style=document.createElement('style')
  style.textContent='.gearSprite{display:block;flex:none;width:52px;height:52px;background-repeat:no-repeat;background-size:'+gearCount*100+'% 100%}'
  document.head.append(style)
  latePicture('.gearSprite',async()=>(await import('./gear-atlas.ts')).gearAtlas)
 }
 let at=index
 for(const key of Object.keys(gearPhotos) as (keyof typeof gearPhotos)[]){if(key===kind)break;at+=gearPhotos[key]}
 const icon=document.createElement('i')
 icon.className='gearSprite'
 icon.style.backgroundPosition=at/(gearCount-1)*100+'% 0'
 return icon
}
