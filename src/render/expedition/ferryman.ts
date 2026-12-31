import * as T from 'three'
import {sculpture} from '../residents/visual/neighbor-model.ts'
import {soft} from '../residents/newcomers/kit.ts'
import {textured} from '../parts/material-grain.ts'

const coat=0xa9733f,deep=0x8a5a30,muzzle=0xc79257,nose=0x54372a,ink=0x2a2020,straw=0xf0cd80,band=0xd2543f,vest=0x3f8f86
const fur=textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.93}),'fur')
/** A capybara in a straw hat who poles the raft along, never in a hurry. Faces +z. */
export function ferrymanModel(){
 const root=new T.Group();root.name='raft-ferryman'
 const feet=sculpture(fur),body=sculpture(fur),head=sculpture(fur)
 for(const s of [-1,1])feet.rings(deep,[[0,.13,.19,s*.2,.07],[.05,.16,.22,s*.2,.08],[.13,.14,.18,s*.2,.04],[.3,.15,.16,s*.19]],16,.9)
 feet.mesh(root,'ferryman-feet')
 // A pear of a body in an open teal vest, pale down the front.
 body.rings(coat,soft([[-.02,.2,.2],[.03,.36,.33],[.2,.45,.42,0,.02],[.42,.44,.42,0,.03],[.64,.37,.35,0,.01],[.8,.29,.28],[.88,.2,.2]]),28,.9)
 body.rings(vest,soft([[.3,.462,.4,0,-.03],[.33,.472,.41,0,-.03],[.5,.45,.395,0,-.03],[.68,.375,.335,0,-.03],[.78,.325,.29,0,-.03],[.8,.3,.27,0,-.03]]),28,.9)
 body.rings(muzzle,soft([[.1,.2,.06,0,.36],[.2,.27,.08,0,.38],[.42,.25,.08,0,.385],[.62,.18,.07,0,.32],[.74,.1,.05,0,.26]]),18,.9)
 const trunk=new T.Group();trunk.position.y=.2;root.add(trunk);body.mesh(trunk,'ferryman-body')
 // The long blunt head of a capybara: a box of a muzzle, eyes high up, small round ears.
 head.rings(coat,soft([[-.24,.2,.2,0,.02],[-.2,.29,.3,0,.05],[-.05,.335,.36,0,.07],[.12,.33,.34,0,.05],[.26,.27,.27,0,.01],[.35,.15,.15]]),28,.82)
 head.rings(muzzle,soft([[-.25,.13,.12,0,.36],[-.22,.215,.2,0,.37],[-.1,.245,.23,0,.38],[.03,.225,.21,0,.36],[.1,.15,.14,0,.33]]),24,.76)
 for(const s of [-1,1]){
  head.bead(nose,s*.075,.045,.562,.048,.034,.03);head.bead(ink,s*.232,.13,.318,.04,.05,.03);head.bead(0xffffff,s*.226,.15,.346,.013,.015,.01)
  head.bead(deep,s*.285,.255,-.02,.09,.1,.06);head.bead(0xd99b7c,s*.288,.255,.03,.05,.06,.022);head.bead(0xeb9a7d,s*.27,-.02,.3,.06,.04,.03)
 }
 for(const s of [-1,1])head.bead(ink,s*.042,-.09,.592,.05,.011,.02)
 // Woven hat with a red band, tipped back so the eyes stay in view.
 const hat=sculpture(textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.96}),'fur'))
 hat.rings(straw,[[.0,.62,.6],[.03,.63,.61],[.075,.44,.43],[.11,.31,.3],[.2,.285,.275],[.33,.21,.2],[.39,.06,.06]],36,.98)
 hat.rings(band,[[.105,.32,.31],[.17,.308,.298]],32,.98)
 const face=new T.Group();face.position.set(0,1.29,.05);root.add(face);head.mesh(face,'ferryman-head')
 const brim=new T.Group();brim.position.set(0,.265,-.04);brim.rotation.x=-.2;face.add(brim);hat.mesh(brim,'ferryman-hat')
 // Both paws hold the pole; each arm hangs from its shoulder and reaches for it.
 const arms=[-1,1].map(s=>{
  const a=sculpture(fur);a.rings(coat,[[-.5,.07,.075],[-.46,.105,.11],[-.36,.09,.095],[-.15,.105,.11],[.02,.115,.12],[.07,.06,.06]],16)
  const g=new T.Group();g.position.set(s*.35,.92,.04);root.add(g);a.mesh(g,'ferryman-arm');return g
 })
 const cane=sculpture(textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),'fur')),pole=new T.Group();pole.name='raft-pole'
 cane.rings(0xc9b266,Array.from({length:19},(_,i)=>[-2.75+i*.22,i%3?.032:.041,i%3?.032:.041] as [number,number,number]),10)
 cane.mesh(pole,'raft-pole');root.add(pole)
 const down=new T.Vector3(0,-1,0),reach=new T.Vector3(),grip=new T.Vector3()
 return {root,
  // `push` is how hard he works: nothing at a landing, all of it out on the river.
  tick(t:number,push:number){
   const turn=t*1.15,stroke=Math.sin(turn)*push,lift=Math.max(0,Math.cos(turn))*push
   trunk.rotation.x=.05*stroke;trunk.scale.set(1+.008*Math.sin(t*1.8),1+.012*Math.sin(t*1.8),1)
   face.rotation.set(.04*stroke+.03*Math.sin(t*.8),.26*Math.sin(t*.37)*(1-.6*push),.025*Math.sin(t*.9));face.position.y=1.29+.01*Math.sin(t*1.8)
   // He faces the bow, so the pole goes into the water beside and behind him.
   pole.position.set(.5,1.02+.16*lift,-.1+.16*stroke);pole.rotation.set(.34-.24*stroke,0,.1)
   arms.forEach((arm,i)=>{
    grip.set(0,i?-.12:.2,0).applyEuler(pole.rotation).add(pole.position)
    reach.copy(grip).sub(arm.position);const far=reach.length()
    arm.quaternion.setFromUnitVectors(down,reach.normalize());arm.scale.y=T.MathUtils.clamp(far/.46,.8,1.75)
   })
  }}
}
