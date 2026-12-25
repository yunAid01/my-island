const clues=['plate','fork','game'] as const
export type CakeClue=typeof clues[number]
const valid=(actor:string)=>/^[0-3]$/.test(actor)
// One bounded integer per authenticated/selected seat. No conversation text.
export function cakeMystery(raw:unknown={}){
 const records:Record<string,number>={}
 if(raw&&typeof raw==='object')for(const actor of ['0','1','2','3']){
  const value=(raw as Record<string,number>)[actor]
  if(value!==undefined&&Number.isInteger(value)&&value>=0&&value<=4)records[actor]=value
 }
 const progress=(actor:string)=>valid(actor)?records[actor]??0:0
 return {
  inspected:(actor:string)=>Math.min(3,progress(actor)),completed:(actor:string)=>progress(actor)===4,
  inspect(actor:string,clue:CakeClue){
   const step=progress(actor)
   if(!valid(actor)||clues[step]!==clue||step>=3)return false
   records[actor]=step+1;return true
  },
  reveal(actor:string){
   if(!valid(actor)||progress(actor)!==3)return false
   records[actor]=4;return true
  },
  snapshot:()=>({...records})
 }
}
