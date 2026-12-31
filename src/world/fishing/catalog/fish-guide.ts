import type {CatchRow} from '../../wardrobe/bag.ts'
import {names,ids} from '../../land/terrain.ts'

export const catchSize=(size:number,roll:number)=>Math.round(size*(.65+.8*roll))
import {lavaFishSpec} from './lava-fish.ts'
import {baitFor,fishRequirement,habitatSpec} from './fishing.ts'
import {isleBait} from '../gear/isle-bait.ts'
import {rods} from '../gear/fishing-rods.ts'
import {fishPrice} from '../market/fish-sale.ts'
export function fishGuide({index,f,entry,donor}:CatchRow,tank:boolean){
 const known=!!entry||tank&&donor>=0
 const req=fishRequirement(f.name),lava=lavaFishSpec(f.name),extra=habitatSpec(f.name),bait=isleBait(baitFor(f.name)??'')
 return {known,title:known?f.name:'미발견',no:String(index+1).padStart(3,'0'),
  island:names[ids.indexOf(f.region)]!,hours:extra?((extra.hours[0]===0&&extra.hours[1]===24?'하루 종일':extra.hours.map(h=>String(h).padStart(2,'0')).join('~')+'시')+(extra.weather==='any'?'':' · '+({clear:'맑음',cloud:'구름·안개',rain:'비'}[extra.weather]))):f.period==='rare'?'종일':f.period==='day'?'06–18시':'18–06시',
  rarity:f.period==='rare'?'희귀':f.period==='day'?'낮':'밤',
  range:catchSize(f.size,0)+'–'+catchSize(f.size,1)+' cm',
  gear:lava?'흑요석 내열 낚싯대 전용':req?rods.find(r=>r.id===req.rod)!.name+' 이상':bait?bait.name+' 미끼 전용':'',habitat:lava?'용암 물길':extra?({river:'강',lake:'호수',pond:'연못',sea:'바다',deep:'심해'}[extra.physicalHabitat]):req?.habitat?({sea:'바다',fresh:'민물',pool:'연못',deep:'심해',lava:'용암 물길'}[req.habitat]):bait?{fresh:'민물',sea:'바다',any:''}[bait.water]:'',
  sale:fishPrice(f),best:entry?entry.best+' cm':'—',kept:entry?.count??0,total:entry?.total??0}
}
