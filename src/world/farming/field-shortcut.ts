import type {Tool} from '../forge/equipment.ts'
import {crops,produceName,stage,type Action,type Settlement} from '../land/settlement.ts'

type Suggestion={label:string,tab:0|1|2}|{label:string,action:Action}
type Point={x:number,z:number}
type Centers=ReadonlyArray<readonly [number,number]>

// Only suggest one action. Walking, request checks and rewards still belong to the
// workshop. Trees answer for themselves in `workshop/tree-controls.ts`.
export function fieldShortcut(tool:Tool,s:{plots:readonly (Settlement['plots'][number]|undefined)[],can:boolean},p:Point,beds:Centers,seed:number,gardenNow:number):Suggestion|undefined{
 if(tool==='hammer')return {label:'건축 열기',tab:2}
 if(tool!=='shovel'&&tool!=='can')return
 const distance=(x:number,z:number)=>(x-p.x)**2+(z-p.z)**2
 let closest=Infinity,target=-1
 for(let i=0;i<beds.length;i++){
  const plot=s.plots[i]
  if(!plot)continue
  const n=stage(plot,gardenNow)
  if(tool==='can'?(!s.can||n!==0):(n!==-1&&n!==3))continue
  const [x,z]=beds[i]!,d=distance(x,z)
  if(d<closest){target=i;closest=d}
 }
 if(target<0)return {label:'텃밭 살피기',tab:0}
 const i=target,plot=s.plots[i]!
 if(tool==='can')return {label:crops[plot.crop]+' 물 주기',action:{type:'water',i}}
 if(plot.crop>=0)return {label:produceName(plot.crop)+' 수확',action:{type:'harvest',i}}
 if(plot.dug)return {label:'씨앗 심기',action:{type:'plant',i,crop:seed}}
 return {label:'밭 일구기',action:{type:'dig',i}}
}
