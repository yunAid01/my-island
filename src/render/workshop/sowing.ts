import {laterRoom} from '../../app/later-room.ts'
import {bedsPerField} from '../../world/farming/fields.ts'
import {bedSites} from '../../world/farming/meadow.ts'
import {seedChoices,type SeedBed} from '../../world/farming/seed-choice.ts'
import type {CloseUp,Host,WorkshopState} from './contracts.ts'

type Input={
 ctx:Pick<Host,'reset'|'notice'|'onHome'|'garden'>,s:WorkshopState,last:()=>number,busy:()=>boolean,distance:(x:number,z:number)=>number,
 sowable:(bed:{x:number,z:number})=>boolean,
 shop:()=>void,pond:()=>void,plant:(i:number,crop:number)=>void,
 /** Sows a meadow bed, or opens its page when no crop is named. */
 grass:(i:number,crop?:number)=>void
}
// An empty bed asks what to grow, wherever it is. The box itself arrives just
// after the island, like the other rooms nobody needs for the first step.
export function sowing({ctx,s,last,busy,distance,sowable,shop,pond,plant,grass}:Input){
 const box=laterRoom(()=>import('./seed-picker.ts').then(m=>m.seedPicker(ctx.reset)),ctx.notice)
 /** `care` opens the page of a bed that has one: widening, fences, lawn. */
 function ask(bed:SeedBed,sow:(crop:number)=>void,care?:()=>void,label='씨앗 심기'):CloseUp{
  return {label,run:()=>box.use(room=>{
   if(busy())return
   const list=seedChoices(bed,s.seeds)
   room.show({list,last:last(),sow:crop=>{if(list.find(c=>c.crop===crop)?.pond)pond();else sow(crop)},more:[
    ...!list.length&&ctx.onHome()?[{key:'shop',text:'상점으로 가기',run:shop}]:[],
    ...care?[{key:'care',text:'밭 돌보기',run:care}]:[]]})
  })}
 }
 return {ask,
  bed:(i:number,label?:string)=>ask(ctx.garden&&i<bedsPerField?'shared':'village',crop=>plant(i,crop),undefined,label),
  grass(){
   const i=bedSites.findIndex((p,j)=>s.meadow?.beds[j]?.crop===-1&&distance(p.x,p.z)<1.9&&sowable(p))
   return i<0?undefined:ask('own',crop=>grass(i,crop),()=>grass(i))
  },
  open:()=>!!box.ready()?.open()}
}
