export const dances={dance:'짝꿍 스텝',twirl:'달빛 왈츠',disco:'콩콩 디스코'}
export type Dance=keyof typeof dances
export const isDance=(s:string):s is Dance=>Object.hasOwn(dances,s)
export type DanceStep=ReturnType<typeof danceStep>
const tau=2*Math.PI

// Both halves of a pair use island time. Late arrivals enter the current
// measure, without a start packet or an accumulated per-frame phase.
export function danceStep(style:Dance,seconds:number,seat:number){
 const mirror=seat%2?-1:1
 const beat=(seconds%(tau*4/6))*6
 const sway=Math.sin(beat),pulse=.5-.5*Math.cos(2*beat)
 let shift=0,lean=0,turn=0,spin=0,hop=0,bob=0,nod=0
 if(style==='dance'){
  shift=.073*sway
  lean=.078*sway
  turn=.25*Math.max(0,sway)
  bob=-.043*(1-pulse)
  nod=.096*Math.sin(2*beat)
 }else if(style==='twirl'){
  // Gather for two beats, turn in opposite directions, finish with a bow.
  const u=Math.max(0,Math.min(1,(beat-tau)/(2*tau)))
  spin=tau*u*u*(3-2*u)
  const wave=Math.sin(beat*.75)
  shift=.052*wave
  lean=.091*wave
  turn=.23*Math.sin(beat*.5)
  nod=.31*Math.max(0,-Math.sin(beat*.25))**6
  bob=-.036*wave*wave-.15*nod
 }else{
  // Ballistic hops, with a brief crouch between landings.
  const air=(beat%Math.PI-Math.PI*.52)/1.04
  hop=.205*Math.max(0,1-air*air)
  bob=-.065*Math.max(0,Math.cos(beat*2))**2
  lean=.137*sway
  shift=.044*sway
  turn=-.29*sway
  nod=.12*Math.cos(beat*2)
 }
 function limb(side:number){
  const s=side*mirror
  const accent=Math.max(0,s*sway)
  if(style==='dance'){
   // Reach towards the partner on the downbeat and kick out on the reply.
   return {open:.46+1.12*accent,reach:.24+.64*Math.max(0,-s*sway),
    out:.115*accent,lift:.101*accent,kick:.079*accent}
  }
  if(style==='twirl'){
   const step=Math.max(0,s*Math.sin(beat*1.5))
   return {open:1.36+.42*s*Math.sin(beat*.5)+.47*Math.sin(beat*.25)**4,
    reach:.41+.21*s*Math.cos(beat*.5),out:0,lift:.071*step,kick:.115*step}
  }
  return {open:.31+2.08*accent,reach:.43+.29*accent,
   out:0,lift:.143*accent,kick:.213*accent}
 }
 return {spin:mirror*spin,turn:mirror*turn,lean:mirror*lean,shift:mirror*shift,
  hop,bob,nod,limbs:[limb(-1),limb(1)] as const}
}
