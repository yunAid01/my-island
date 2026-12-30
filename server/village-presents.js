import {withRow} from './village-rows.js'
import {emptyRounds,presentCommand,validPresentCommand} from '../src/world/presents/present-round.js'

// Every seat of every world has its own count, kept apart from the players'
// saves so that no save can bring the next set of presents forward.
export async function villagePresents(key,player,command,member=null,row=withRow){
 if(!validPresentCommand(command))return {code:400}
 return row(key,0,data=>{
  const store=data.presents??emptyRounds(member?.four?5:4)
  const {write,result}=presentCommand(store,player,command,Date.now())
  if(write)data.presents=store
  return {write,result:{code:200,data:result}}
 },member)
}
