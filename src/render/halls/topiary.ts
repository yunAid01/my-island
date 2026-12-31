import type {Joiner} from '../parts/house-kit.ts'
import {bead} from './parts.ts'
// 꾸익이 clipped out of a bush, in a round bed of white flowers.
export function topiaryPig(k:Joiner){
 const a=0x5fae55,b=0x74bf5e
 k.pole(0xb9835a,0,.07,0,.5,.14);k.pole(0x6b4c3a,0,.142,0,.46,.02)
 for(const x of [-.18,.18])for(const z of [-.2,.16])k.ball(a,x,.24,z,.11,.16,.11)
 k.ball(a,0,.55,-.06,.36,.31,.42);k.ball(b,0,.82,.26,.29,.27,.27);k.ball(0x8fd06f,0,.77,.52,.13,.1,.08)
 for(const e of [-1,1]){bead(k,0x3f7a45,[e*.045,.77,.6],.024);bead(k,0x2f4a34,[e*.12,.89,.49],.03);k.ball(a,e*.19,1.06,.22,.09,.13,.06,{rz:-e*.4})}
 k.tube(a,.028,[[0,.62,-.46],[.09,.68,-.52],[.02,.75,-.55],[-.05,.68,-.56]],5)
 for(let i=0;i<30;i++){const y=1-2*(i+.5)/30,r=Math.sqrt(1-y*y),q=i*2.4;bead(k,i%2?0x7cc864:0x54a04c,[.35*r*Math.cos(q),.55+.3*y,-.06+.41*r*Math.sin(q)],.05)}
 for(let i=0;i<9;i++)bead(k,i%2?0xffffff:0xffc6d6,[.41*Math.cos(i*.7),.18,.41*Math.sin(i*.7)],.055)
}
