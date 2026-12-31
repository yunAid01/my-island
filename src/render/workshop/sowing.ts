import {laterRoom} from '../../app/later-room.ts'
import {isShared} from '../../world/farming/farm-beds.ts'
import {seedChoices,type SeedBed} from '../../world/farming/seed-choice.ts'
import type {CloseUp,Host,WorkshopState} from './contracts.ts'

type Input={
 ctx:Pick<Host,'reset'|'notice'|'garden'>,s:WorkshopState,last:()=>number,busy:()=>boolean,plant:(slot:number,crop:number)=>void
}
// An empty bed asks one thing, wherever it is: which seed. One that is not in
// the bag is paid for as it is sown. The box itself arrives just after the
// island, like the other rooms nobody needs for the first step.
export function sowing({ctx,s,last,busy,plant}:Input){
 const box=laterRoom(()=>import('./seed-picker.ts').then(m=>m.seedPicker(ctx.reset)),ctx.notice)
 function ask(bed:SeedBed,sow:(crop:number)=>void):CloseUp{
  return {label:'씨앗 심기',run:()=>box.use(room=>{
   if(!busy())room.show({list:seedChoices(bed,s.seeds,s.miles),last:last(),miles:bed==='own'?s.miles:undefined,sow})
  })}
 }
 return {ask,
  bed:(slot:number)=>ask(!isShared(slot)?'own':ctx.garden?'shared':'free',crop=>plant(slot,crop)),
  open:()=>!!box.ready()?.open()}
}
