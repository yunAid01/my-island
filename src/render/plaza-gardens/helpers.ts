import type * as T from 'three'
import type {Helper} from '../../world/plaza/plaza-gardens.ts'
import {joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {animalFigure,sculptAhead} from '../people/animal-crew.ts'
import {breathe} from '../shops/shop-goods.ts'
import {crown,greens,lathe} from './plants.ts'

// Everyone who works here wears something of the house on their head.
const hats:Record<Helper['hat'],(k:ReturnType<typeof joiner>)=>void>={
 straw(k){lathe(k,0xf0cf83,0,.4,0,[[.6,.0],[.6,.05],[.34,.08],[.31,.27],[.18,.36],[0,.38]],24);lathe(k,0x5fae55,0,.48,0,[[.35,0],[.345,.09],[.3,.09]],24)},
 flowers(k){for(let i=0;i<14;i++){const a=i*Math.PI/7,x=.4*Math.cos(a),z=.36*Math.sin(a);k.ball(greens[i%4]!,x,.44,z,.1,.06,.1);k.ball([0xff8fab,0xffffff,0xffd34f,0xb79af0][i%4]!,x*1.06,.5,z*1.06,.085,.06,.085);k.ball(0xffe07a,x*1.08,.55,z*1.08,.035)}},
 lamp(k){lathe(k,0x4f5f8f,0,.38,-.02,[[.43,0],[.41,.12],[.28,.27],[0,.33]],22);k.box(0xe8b14a,0,.52,.38,.22,.2,.1);k.ball(0xfff3b0,0,.52,.45,.08)},
 cap(k){lathe(k,0xe4573f,0,.38,-.03,[[.43,0],[.41,.13],[.27,.28],[0,.34]],22);k.ball(0xe4573f,0,.41,.4,.3,.035,.24);k.ball(0xffd45c,0,.72,-.03,.06)},
 leaf(k){lathe(k,0x6fbf5a,0,.42,0,[[.55,.0],[.5,.06],[.3,.1],[0,.13]],7);k.within(0,.5,0,{},()=>crown(k,[0x5fae55,0x7cc35a],0,0,0,3,.34,.1,.9,.2))}
}
// One friend is carved a frame, so walking in never stalls.
export function helpers(root:T.Object3D,list:readonly Helper[],work?:(f:ReturnType<typeof animalFigure>,helper:Helper,t:number,visitor?:{x:number,z:number})=>void){
 const waiting=[...list],out:{figure:ReturnType<typeof animalFigure>,helper:Helper}[]=[]
 return (t:number,visitor?:{x:number,z:number})=>{
  const next=waiting[0]
  if(next&&sculptAhead(next.animal)){waiting.shift();const f=animalFigure(root,next.animal),k=joiner(next.x*7+next.z);f.model.position.set(next.x,.05,next.z);f.model.rotation.y=next.turn;f.model.scale.setScalar(.9)
   hats[next.hat](k);const hat=group(f.head);hat.add(k.bake('helper-hat'));f.model.name='helper-'+next.id;out.push({figure:f,helper:next})}
  out.forEach(({figure,helper},i)=>{breathe(figure,t+i*1.7);work?.(figure,helper,t,visitor)})
 }
}
