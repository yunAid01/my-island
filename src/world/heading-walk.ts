type ArrowInput={forward:boolean,turn:number,reverse:boolean}
// A model faces +Z at yaw zero; screen right from behind is a negative yaw.
// Turning consumes no travel distance and a single down press completes one U-turn.
export function headingWalk(){
 let remaining=0
 const reset=()=>{remaining=0}
 function step({forward,turn,reverse}:ArrowInput,yaw:number,dt:number,enabled=true){
  if(!enabled){reset();return}
  if(reverse)remaining=Math.PI
  const limit=4.2*Math.max(0,Math.min(.05,dt))
  if(turn){remaining=0;yaw-=turn*limit}
  if(remaining>0){
   const amount=Math.min(remaining,limit)
   remaining-=amount
   return {x:0,z:0,yaw:yaw-amount}
  }
  if(forward)return {x:Math.sin(yaw),z:Math.cos(yaw),yaw}
  if(turn)return {x:0,z:0,yaw}
 }
 return Object.assign(step,{reset})
}
