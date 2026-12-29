import * as T from 'three'
import {railJoiner,turned} from '../../island-rail/parts.ts'
import {swingShape} from '../../../world/build/works.ts'
import {swingSeat} from '../../../world/homestead/park-seats.ts'

const oak=0xc78d58,cream=0xfff3d8,leaf=[0x82b863,0x78ae5b] as const,rose=[0xff9fb0,0xffd37a,0xfff3e2] as const
const {half,foot,gap,bar}=swingShape
export function swingModel(){
 const k=railJoiner(929),top=bar+.09,root=new T.Group()
 k.pole(oak,0,top,0,.095,half*2+.36,{rz:Math.PI/2})
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   k.tube(cream,.085,[[s*(half-.06),top,0],[s*(half-.02),top/2,f*foot/2],[s*half,-.35,f*foot*1.06]],7)
   turned(k,0xe2d8c6,s*half,0,f*foot*.98,[[0,-.4],[.2,-.4],[.2,.06],[.16,.1],[0,.1]],10)
  }
  k.box(oak,s*(half-.03),1.02,0,.09,.1,foot*1.2);k.ball(0xeab54c,s*(half+.2),top,0,.13)
  for(const e of [-.42,.42])k.pole(0x4c5a66,s*gap+e,top,0,.115,.07,{rz:Math.PI/2})
  // Vines wound up the outer legs, thicker near the beam.
  for(let i=0;i<9;i++){const t=.3+i*.08,f=i%2?1:-1,z=f*foot*(1-t)*.98;k.ball(leaf[i%2]!,s*(half+.05),top*t,z,.12,.1,.12);if(i%3===0)k.ball(rose[i/3%3]!,s*(half+.13),top*t+.05,z,.055)}
 }
 for(let i=0;i<15;i++){const x=-1.75+i*.25;k.ball(leaf[i%2]!,x,top+.1,.02*(i%3-1),.15,.1,.13);if(i%2===0)k.ball(rose[i/2%3]!,x+.05,top+.17,.06,.06)}
 root.add(k.bake('isle-work-swing'))
 for(const s of [-1,1]){const b=new T.Mesh(swingBoard(),boardPaint());b.name='swing-board';b.position.set(s*gap,bar,0);root.add(b)}
 return root
}
// One seat with its two ropes, hung from the origin.
let hung:T.Mesh<T.BufferGeometry,T.Material>|undefined
export const swingBoard=()=>(hung??=board()).geometry,boardPaint=()=>(hung??=board()).material
function board(){
 const k=railJoiner(937),d=swingSeat-bar
 for(const x of [-.42,.42]){k.pole(0xd8c69a,x,d/2,0,.024,-d);k.ball(0xd8c69a,x,d+.02,0,.05)}
 k.box(oak,0,d,0,1.02,.07,.4,undefined,.03);k.box(cream,0,d-.045,0,.8,.03,.1)
 return k.bake('isle-swing-board') as T.Mesh<T.BufferGeometry,T.Material>
}
