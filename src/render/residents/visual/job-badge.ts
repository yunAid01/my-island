import type * as T from 'three'
import {carve} from '../../carvings.ts'
import {box} from '../../toys.ts'

const cream=0xfff2d8,brass=0xfab73c,ink=0x392633
// What a villager wears on the front tells their trade.
export function badge(uniform:T.Group,job:string,lunar:boolean,h:number,level:number,apron:number){
 if(lunar){
  box(uniform,cream,0,level,-apron,.65,.68,.33)
  box(uniform,cream,0,level,apron,.45,.32,.12)
  box(uniform,0x466495,0,level,apron+.066,.36,.245,.04)
  carve('spark',uniform,brass,0,level,apron+.099,.093)
  box(uniform,cream,.29,h*.01,-apron,.04,.56,.04)
  carve('spark',uniform,0x82ecff,.29,h*.01+.28,-apron,.079)
 }else if(['florist','botanist','healer','coral','kelp','weaver','tea'].includes(job)){
  for(const side of [-1,1])carve('leaf',uniform,0x357957,side*.09,level,apron,.103,.155,.056).rotation.z=-side*.76
  carve('spark',uniform,brass,0,level+.09,apron+.052,.125)
 }else if(['pilot','diver','miner','smith','fisher','sailor','guard','forge'].includes(job)){
  box(uniform,ink,0,level,apron,.47,.103,.071)
  for(const s of [-1,1]){
   box(uniform,brass,s*.132,level,apron+.04,.22,.194,.082)
   box(uniform,0x305171,s*.132,level,apron+.089,.152,.119,.036)
  }
 }else{
  box(uniform,0x6e4836,0,level,apron-.02,.089,.61,.053).rotation.z=-.72
  box(uniform,0xc87a42,.16,level-.105,apron,.34,.244,.145)
  box(uniform,cream,.16,level-.06,apron+.073,.35,.124,.038)
  carve('pin',uniform,brass,.16,level-.111,apron+.103,.041)
 }
}
