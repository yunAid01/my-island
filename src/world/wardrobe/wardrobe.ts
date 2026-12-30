import {residents} from '../residents/roster/neighbors.ts'

// One logical clock per household. Broadcast only the sender's own choices.
// Remote appearances must never become writes to this player's saved profile.
export type Looks=readonly (readonly [number,number])[]
export function validLooks(data:unknown):data is Looks{
 return Array.isArray(data)&&(data.length===residents.length||data.length===4)&&data.every((value,i)=>
  Array.isArray(value)&&value.length===2&&Number.isSafeInteger(value[0])&&value[0]>=0&&
  value[0]<Number.MAX_SAFE_INTEGER&&Number.isInteger(value[1])&&value[1]>=0&&value[1]<residents[i]!.length)
}

export function wardrobe(role:number,saved:readonly number[]){
 const choices=residents.map((group):readonly [number,number]=>[0,saved[group[0]!.slot]??0])
 const times=choices.map(()=>0)
 const display=choices.map(c=>c[1])
 function observe(peer?:Looks){
  for(let i=0;i<choices.length;i++){
   const [turn,look]=choices[i]!,other=peer?.[i]
   times[i]=Math.max(times[i]!,other?.[0]??0)
   // The two players may change the same outfit before either hears from the other.
   display[i]=other&&(other[0]>turn||other[0]===turn&&role===1)?other[1]:look
  }
  return display
 }
 function choose(i:number,look:number){
  const turn=times[i]!+1
  times[i]=turn
  choices[i]=[turn,look]
 }
 return {observe,choose,packet:():Looks=>choices.slice()}
}
