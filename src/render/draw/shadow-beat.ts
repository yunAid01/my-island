// The sun redraws the whole village into its shadow map. While frames are slow,
// do that on every other frame; the map and its matrix stay a matching pair, so
// still things never flicker. A fast machine keeps a fresh map every frame.
export function shadowBeat(){
 let mean=16,last:number|undefined,until=0,odd=false,x=0,z=0
 return (now:number,at:{x:number,z:number})=>{
  const dt=last===undefined?16:now-last
  last=now
  // A pause, such as a hidden tab or a loading screen, says nothing about speed.
  if(dt>0&&dt<400)mean+=(dt-mean)*.06
  if(mean>21)until=now+20000
  const jump=Math.hypot(at.x-x,at.z-z)>3||dt>=400
  odd=!odd||jump||now>=until
  if(odd){x=at.x;z=at.z}
  return odd
 }
}
