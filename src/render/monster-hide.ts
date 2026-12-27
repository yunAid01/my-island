import * as T from 'three'
import type {Sculpture} from './monster-sculpt.ts'
import {type Species,stone,ivory} from './monster-species.ts'

// Cross sections from tail to throat. The back and belly have separate
// contours. Width is a half span, measured at the flank.
export type Section=[z:number,width:number,belly:number,back:number]
export function hide(p:Sculpture,rings:Section[],coat:number,belly:number,edge=1,n=16){
 const curve=(v:number)=>Math.sign(v)*Math.abs(v)**edge
 const ring=(t:number)=>rings[Math.round(t*(rings.length-1))]!
 p.surface(n,rings.length-1,(u,t)=>{
  const [z,w,lo,hi]=ring(t)
  const angle=(u-.5)*2*Math.PI
  return new T.Vector3(w*curve(Math.sin(angle)),lo+(hi-lo)*(.5+.5*curve(Math.cos(angle))),z)
 },(u,t)=>{
  const h=Math.cos((u-.5)*2*Math.PI)
  const shade=h<-.45?belly:coat
  const bands=.87+.15*h+.036*Math.cos(13*t+u*11)
  return new T.Color(shade).multiplyScalar(bands).getHex()
 })
}

// The major load-bearing spans. Limbs, headdress and tail move separately.
const profiles={
 basalt:[[-.55,0,.06,.06],[-.39,.61,-.28,.39],[-.12,.74,-.36,.5],[.23,.66,-.38,.4],[.45,.42,-.24,.28],[.51,0,0,0]],
 ibex:[[-.74,0,.04,.04],[-.6,.32,-.23,.27],[-.33,.36,-.26,.29],[0,.31,-.23,.29],[.28,.4,-.37,.38],[.51,.29,-.19,.5],[.61,0,.24,.24]],
 bison:[[-.79,0,-.04,-.04],[-.6,.38,-.24,.19],[-.26,.41,-.22,.34],[.14,.52,-.36,.53],[.38,.49,-.34,.49],[.64,0,.08,.08]],
 grove:[[-.48,0,.13,.13],[-.34,.36,-.39,.46],[0,.41,-.43,.57],[.32,.34,-.41,.5],[.45,0,0,0]],
 reef:[[-.76,0,.05,.05],[-.58,.27,-.24,.31],[-.33,.56,-.39,.47],[.1,.67,-.44,.48],[.43,.52,-.31,.27],[.57,0,-.05,-.05]],
 dune:[[-.68,0,.08,.08],[-.56,.34,-.14,.18],[-.25,.43,-.22,.25],[.06,.48,-.19,.21],[.39,.35,-.16,.16],[.49,0,0,0]],
 briar:[[-.72,0,.03,.03],[-.54,.48,-.27,.33],[-.19,.57,-.32,.48],[.19,.48,-.27,.34],[.44,.32,-.17,.17],[.53,0,0,0]],
 monolith:[[-.39,0,.05,.05],[-.26,.59,-.25,.34],[0,.61,-.4,.39],[.25,.52,-.31,.24],[.36,0,-.06,-.06]]
} satisfies Record<string,Section[]>
export function guardianHide(p:Sculpture,[kind,c,,d]:Species){
 if(!(kind in profiles))throw new Error('Missing guardian profile: '+kind)
 hide(p,profiles[kind as keyof typeof profiles],c,kind==='ibex'?ivory:d,stone(kind)?.42:kind==='dune'?.64:.88)
}
