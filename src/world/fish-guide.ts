import type {CatchRow} from './bag.ts'
import {names,ids} from './terrain.ts'

export const catchSize=(size:number,roll:number)=>Math.round(size*(.65+.8*roll))
import {rollMileage,type MileageRange} from './mileage.ts'
export function catchMileageRange(period:string,first:boolean):MileageRange{
 const range=period==='rare'?[30,60]:[5,15]
 const discovery=first?(period==='rare'?5:15):0
 return [range[0]!+discovery,range[1]!+discovery]
}
export const catchBonus=(period:string,first:boolean,roll=Math.random())=>rollMileage(catchMileageRange(period,first),roll,period==='rare'?1.45:1)
export function fishGuide({index,f,entry,donor}:CatchRow,tank:boolean){
 const known=!!entry||tank&&donor>=0
 return {known,title:known?f.name:'미발견',no:String(index+1).padStart(3,'0'),
  island:names[ids.indexOf(f.region)]!,hours:f.period==='rare'?'종일':f.period==='day'?'06–18시':'18–06시',
  rarity:f.period==='rare'?'희귀':f.period==='day'?'낮':'밤',
  range:catchSize(f.size,0)+'–'+catchSize(f.size,1)+' cm',
  miles:catchMileageRange(f.period,!entry).join('–'),best:entry?entry.best+' cm':'—',kept:entry?.count??0,total:entry?.total??0}
}
