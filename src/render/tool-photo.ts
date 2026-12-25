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
