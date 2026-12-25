import type {Tool} from '../equipment.ts'
import {span} from '../harbor.ts'
import {crops,produceName,stage,type Action,type Settlement} from '../settlement.ts'
import {trees} from '../walk.ts'

type Suggestion={label:string,tab:0|1|2}|{label:string,action:Action}
type Point={x:number,z:number}
type Centers=ReadonlyArray<readonly [number,number]>

// Only suggest one action. Walking, request checks and rewards still belong to the
// workshop. Tree regrowth is device-local, while online crops use the garden clock.
export function fieldShortcut(tool:Tool,s:Settlement,p:Point,beds:Centers,seed:number,
 gardenNow:number,treeNow=gardenNow):Suggestion|undefined{
 if(tool==='hammer')return {label:'건축 열기',tab:2}
 if(tool!=='axe'&&tool!=='shovel'&&tool!=='can')return
 const distance=(x:number,z:number)=>(x-p.x)**2+(z-p.z)**2
 let closest=Infinity,target=-1
 if(tool==='axe'){
  if(s.axe)for(let i=0;i<trees.length;i++){
   if(s.cut[i]!>treeNow)continue
   const [x,z]=trees[i]!,d=distance(x*span,z*span)
   if(d<closest){target=i;closest=d}
  }
  return target<0?{label:'벌목 살피기',tab:1}:{label:'나무 베기',action:{type:'chop',i:target}}
 }
 for(let i=0;i<beds.length;i++){
  const plot=s.plots[i]
  if(!plot)continue
  const n=stage(plot,gardenNow)
  if(tool==='can'?(!s.can||n!==0):(n!==-1&&n!==3))continue
  const [x,z]=beds[i]!,d=distance(x,z)
  if(d<closest){target=i;closest=d}
 }
 if(target<0)return {label:'텃밭 살피기',tab:0}
 const i=target,plot=s.plots[i]!,bed=(i+1)+'번 '
 if(tool==='can')return {label:bed+crops[plot.crop]+' 물 주기',action:{type:'water',i}}
 if(plot.crop>=0)return {label:bed+produceName(plot.crop)+' 수확',action:{type:'harvest',i}}
 if(plot.dug)return {label:bed+crops[seed]+' 심기',action:{type:'plant',i,crop:seed}}
 return {label:bed+'땅 파기',action:{type:'dig',i}}
}
