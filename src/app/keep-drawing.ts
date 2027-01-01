// One broken frame used to stop the island for good: three.js asks for the next
// frame only after this one has returned. Say what broke and draw on; stop only
// when the trouble does not pass, and then tell the player so.
export function keepDrawing(draw:()=>void,{most=40,say=(error:unknown)=>reportError(error),stopped=()=>{dispatchEvent(new Event('island-stopped'))}}={}){
 let broken=0
 return ()=>{
  try{draw();broken=0}
  catch(error){
   if(++broken>=most){stopped();throw error}
   if(broken===1)say(error)
  }
 }
}
