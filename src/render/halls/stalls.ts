import type * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import type {Hall} from '../../world/halls/own-rooms.ts'
import {nearStall,stalls,stallSize,type Stall} from '../../world/halls/stalls.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {wallSign} from '../shops/shop-room.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {roomStaff} from '../staff/work-motions.ts'
import {crown,greens,lathe} from '../plaza-gardens/plants.ts'
import {bead} from './parts.ts'
import {daisy} from './heads.ts'
import {plantModel} from './models.ts'
const looks={garden:{cloth:[0x5fae7f,0xfffaf0],wood:0xb98357,dark:0x8a5f40,sign:['#fffaf0','#5fae7f','#2f7a4a'],show:[[519,-1.02,.5],[514,.0,.46],[518,.98,.62]],side:[515,516]},
 bugs:{cloth:[0xf0a63a,0xfff6df],wood:0xa9744a,dark:0x7a5236,sign:['#fff6df','#e0903a','#7a2f2c'],show:[[523,-1.02,.72],[527,.02,.62],[525,1.0,.56]],side:[522,521]}} as const
const top=.98
function stand(k:Joiner,hall:Hall){
 const l=looks[hall],{w,d}=stallSize
 // The counter: boards between posts, a thick top and a crate shelf in front.
 k.box(l.dark,0,.08,.1,w*2,.16,d*1.3);for(let i=0;i<11;i++)k.box(l.wood,-w+.14+i*.282,.52,d*.7,.262,.78,.06,undefined,.08);for(const e of [-1,1])for(let i=0;i<4;i++)k.box(l.wood,e*(w-.03),.52,-.32+i*.29,.06,.78,.27,undefined,.08)
 k.box(0xe9cfa0,0,top-.05,.32,w*2+.16,.1,.98);k.box(l.dark,0,top-.13,.32,w*2+.02,.06,.86)
 for(const x of [-1,1])for(const z of [-1,1]){k.pole(l.dark,x*(w-.02),1.22,z>0?d-.12:-d+.12,.055,2.44);k.ball(0xe8b14a,x*(w-.02),2.47,z>0?d-.12:-d+.12,.075)}
 // A striped cloth over them, dipping to the front with a scalloped hem.
 const n=11,step=(w*2+.4)/n
 for(let i=0;i<n;i++){const c=l.cloth[i%2]!,x=-w-.2+(i+.5)*step;k.box(c,x,2.62,-d*.42,step+.004,.035,1.02,{rx:-.3},0);k.box(c,x,2.655,.34,step+.004,.035,.72,{rx:.28},0);k.pole(c,x,2.5,.69,step/2,.03,{rx:Math.PI/2},0);k.box(c,x,2.53,.69,step+.004,.09,.03,undefined,0)}
 k.box(l.dark,0,2.76,-.02,w*2+.44,.06,.06);k.box(l.dark,0,2.99,.06,2.22,.52,.05,{rx:-.3});for(const x of [-.8,.8])k.box(l.dark,x,2.86,.0,.06,.3,.06)
 // Things that are only for looks: a till box, a vase, a string of bunting.
 k.box(0x9a6a45,.52,top+.08,.52,.22,.16,.16);k.box(0xe8b14a,.52,top+.17,.52,.24,.03,.18);lathe(k,0xd97a52,-.5,top,.5,[[.05,0],[.09,.09],[.05,.17],[.07,.2],[0,.18]],12)
 for(let i=0;i<5;i++)daisy([0xffffff,0xff9fc0,0xffd45c][i%3]!,0xf5a93c,7)(k,[-.5+.08*Math.cos(i*1.26),top+.29+.03*(i%2),.5+.08*Math.sin(i*1.26)],.05,1)
 for(const e of [-1,1]){lathe(k,0xa9744a,e*(w+.24),0,d-.1,[[.17,0],[.25,.3],[.27,.34],[.22,.34],[0,.3]],14);crown(k,greens,e*(w+.24),.32,d-.1,9,.42,.07,.8,.5);for(let i=0;i<6;i++)bead(k,[0xff8fab,0xffd45c,0xffffff][i%3]!,[e*(w+.24)+.17*Math.cos(i*1.05),.48+.04*(i%2),d-.1+.17*Math.sin(i*1.05)],.055)}
}
/** The two ornament stalls outside the halls, each with its own clerk. */
export function ornamentStalls(home:T.Object3D){
 const placed:{s:Stall,root:T.Group,made:boolean,clerk?:ReturnType<typeof animalFigure>}[]=stalls.map(s=>{const root=group(home as T.Group);root.name='ornament-stall-'+s.hall;root.visible=false;return {s,root,made:false}})
 const visits:Record<Hall,number>={garden:0,bugs:0}
 function build(p:typeof placed[number]){
  const {s,root}=p,y=terrainMesh(false)(s.x,s.z),l=looks[s.hall]
  root.position.set(s.x/span,y/rise,s.z/span);root.scale.set(1/span,1/rise,1/span)
  const inner=group(root);inner.rotation.y=s.turn
  const k=joiner(s.hall==='garden'?1671:1672);stand(k,s.hall);inner.add(k.bake('ornament-stall',true))
  for(const [kind,x,size] of l.show){const m=plantModel(kind,3).clone();m.position.set(x,top,.24);m.scale.setScalar(size);inner.add(m)}
  l.side.forEach((kind,i)=>{const m=plantModel(kind,3).clone();m.position.set((i?1:-1)*(stallSize.w+.62),0,-.35);m.rotation.y=i?-.3:.3;m.scale.setScalar(.8);inner.add(m)})
  const sign=wallSign(inner,s.name,2.1,.42,0,3.0,.1,[...l.sign]);sign.rotation.x=-.3
  p.clerk=animalFigure(inner,s.hall==='garden'?'hedgehog':'raccoon');p.clerk.model.position.set(0,.16,-.42);p.made=true
 }
 return {
  nearby(x:number,z:number,open:(hall:Hall,hello:string)=>void){
   const s=nearStall(x,z)
   return s&&{label:s.name+' 구경하기',run:()=>open(s.hall,s.clerk+': '+s.hello[visits[s.hall]++%s.hello.length]!)}
  },
  tick(t:number,p:{x:number,z:number}){
   for(const v of placed){
    const far=Math.hypot(p.x-v.s.x,p.z-v.s.z);v.root.visible=far<70
    if(far>=70)continue
    if(!v.made){build(v);return}
    if(far<30){const dx=p.x-v.s.x,dz=p.z-v.s.z,c=Math.cos(v.s.turn),n=Math.sin(v.s.turn);roomStaff(v.clerk!,v.s.hall==='garden'?'garden':'insectarium',t,{x:dx*c-dz*n,z:dx*n+dz*c})}
   }
  }
 }
}
