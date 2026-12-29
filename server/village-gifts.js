import {withRow} from './village-rows.js'
import {emptyGifts,giftCommand,validCommand} from '../src/world/gifts/gift-store.js'

// All four seats share one set of barrels in the first row. The row is swapped
// atomically, so two people reaching for one gift never both receive it.
export const giftOps=['giftRead','giftPut','giftTake']
export async function villageGifts(key,player,command,member=null,row=withRow){
 if(!validCommand(command))return {code:400}
 return row(key,0,data=>{
  const store=data.gifts??emptyGifts(member?.four?5:4)
  const {write,result}=giftCommand(store,player,command,Date.now())
  if(write)data.gifts=store
  return {write,result:{code:200,data:result}}
 },member)
}
