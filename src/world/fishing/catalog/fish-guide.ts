import type {CatchRow} from '../../bag.ts'
import {names,ids} from '../../terrain.ts'

export const catchSize=(size:number,roll:number)=>Math.round(size*(.65+.8*roll))
import {fishRequirement} from './fishing.ts'
import {rods} from '../gear/fishing-rods.ts'
import {fishPrice} from '../market/fish-sale.ts'
export function fishGuide({index,f,entry,donor}:CatchRow,tank:boolean){
 const known=!!entry||tank&&donor>=0
 const req=fishRequirement(f.name)
 return {known,title:known?f.name:'미발견',no:String(index+1).padStart(3,'0'),
  island:names[ids.indexOf(f.region)]!,hours:f.period==='rare'?'종일':f.period==='day'?'06–18시':'18–06시',
  rarity:f.period==='rare'?'희귀':f.period==='day'?'낮':'밤',
  range:catchSize(f.size,0)+'–'+catchSize(f.size,1)+' cm',
  gear:req?rods.find(r=>r.id===req.rod)!.name+' 이상':'',habitat:req?.habitat?({sea:'바다',fresh:'민물',pool:'연못',deep:'심해'}[req.habitat]):'',
  sale:fishPrice(f),best:entry?entry.best+' cm':'—',kept:entry?.count??0,total:entry?.total??0}
}
