import type {Region} from '../../world/land/terrain.ts'
import type {Options} from './shared.ts'
import {groupGuides,type Guide} from './guides.ts'

export function renderGuideList(ctx:Options,panel:HTMLDialogElement,routes:HTMLElement,id:Region,seed:number,guides:Guide[],close:()=>void,pointerGuide:(guide:Guide)=>void,clearPointer:(guide:Guide)=>void,focusGuide:(guide:Guide)=>void,clearFocus:(guide:Guide)=>void){
 if(ctx.walk)for(const group of groupGuides(guides)){
    const groupNode=document.createElement('div')
    groupNode.className='mapGroup';groupNode.style.setProperty('--ink',group.ink)
    const heading=document.createElement('h3');heading.textContent=group.name
    const list=document.createElement('div');list.className='mapPlaces'
    for(const {guide,number} of group.guides){
     const {label,key,goal}=guide
     const button=document.createElement('button')
     const badge=document.createElement('span'),text=document.createElement('span')
     badge.textContent=String(number);text.textContent=label
     button.type='button';button.append(badge,text);button.dataset.walk=key;button.dataset.mapHighlight='false'
     button.title=label+' 걸어가기'
     button.onpointerenter=e=>{if(e.pointerType!=='touch')pointerGuide(guide)}
     button.onpointerleave=()=>{clearPointer(guide)}
     button.onfocus=()=>{if(button.matches(':focus-visible'))focusGuide(guide)}
     button.onblur=()=>{clearFocus(guide)}
     button.onclick=()=>{
      if(!panel.open||id!==ctx.region()||seed!==ctx.seed())return
      close()
      ctx.walk?.(goal.x,goal.z,()=>{if(key==='fir')ctx.viewFir?.()})
     }
     list.append(button)
    }
    groupNode.append(heading,list);routes.append(groupNode)
   }
}
