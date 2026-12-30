import {MathUtils} from 'three'
import {stageCenter} from '../../../world/plaza/concert.ts'
import {danceStep} from '../../../world/quests/dance.ts'
import type {botta} from '../botta/botta.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'

// The four artists enter in pairs, followed by the neighbors in their current
// outfits. Use the same bodies as the street and porch, including handheld props.
const marks=[
 [-4.47,.6,.38,'dance'],[4.47,.6,.5,'twirl'],
 [-2.88,.02,0,'dance'],[2.88,.02,.1,'disco'],
 [-3.01,2.81,.42,'disco'],[3.09,2.81,.56,'dance'],[-4.86,2.86,.86,'dance']
] as const
export function stageNeighbors(market:ReturnType<typeof botta>,neighbors:(()=>ReturnType<typeof neighborModel>)[]){
 let time=0,watcher=false
 return (t:number,dt:number,playing:boolean,near=true,audience=false)=>{
  time=near?MathUtils.clamp(time+dt*(playing?1:-1.36),0,2.35):0
  if(!time){watcher=false;return}
  if(audience)watcher=true
  const band=market.band()
  for(const [i,[x,z,delay,style]] of marks.entries()){
   const artist=band[i],guest=artist?undefined:neighbors[i-band.length]!()
   const actor=artist?artist.actor:guest!.root
   const side=Math.sign(x),u=MathUtils.smoothstep(time,delay,1.45+delay)
   const pose=danceStep(style,t+i*.093,i)
   const sway=Math.sin(6*t+i*.42),weight=MathUtils.smoothstep(u,.76,1)
   const yaw=(playing?-1:1)*side*1.57
   const turn=artist?pose.turn-side*.186+pose.spin:-side*1.51+pose.turn
   if(watcher&&i===band.length&&guest){
    actor.position.set(stageCenter.x+1.65-4*(1-u),.036,stageCenter.z+3.6+(1-u))
    actor.rotation.set(0,Math.PI,0)
    guest.animate(t,1-weight,weight>.5,weight>.9&&sway>.39)
    continue
   }
   actor.position.set(stageCenter.x+x+side*6.1*(1-u)+weight*pose.shift,
    .036+pose.hop*weight+(1-weight)*.06*Math.abs(Math.sin(t*9)),
    stageCenter.z+z+.16*(1-u))
   actor.rotation.set(artist?pose.nod*weight:0,MathUtils.lerp(yaw,turn,weight),artist?pose.lean*weight:0)
   if(artist){
    artist.dance(t,u<.99,sway*.47,weight*(.62+.38*Math.cos(t*6+i)))
   }else if(guest){
    guest.animate(t+i*.3,1-weight,weight>.3,weight>.9&&sway>.39)
    guest.body.rotation.z+=weight*pose.lean
    guest.head.rotation.x+=weight*pose.nod
    guest.leftHand.parent!.rotation.z+=weight*pose.limbs[1].open
    guest.rightHand.parent!.rotation.z=-weight*pose.limbs[0].open
   }
  }
 }
}
