import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'

// You can tell what 나뭇결 sells from across the plaza: a sofa for a roof,
// with cushions, a knitted throw and a reading lamp that lights at dusk.
const velvet=0x3f8a78,shade=0x357565,wood=0x84442e,brass=0xe5b867,cream=0xffedc7
export function sofaRoof(k:Joiner,g:T.Group,w:number){
 const half=w+.38
 k.box(wood,0,3.0,-.2,half*2+.16,.16,3.02)
 k.within(0,3.08,-.2,{},()=>{
  // Seat with three plump cushions.
  k.loft(shade,[[0,half,1.42],[.4,half+.02,1.44],[.46,half-.05,1.38]],9)
  for(let i=-1;i<=1;i++)k.within(i*(half-.42)*.66,.4,.18,{},()=>k.loft(velvet,[[0,(half-.45)*.325,1.12],[.12,(half-.45)*.335,1.17],[.28,(half-.45)*.325,1.12],[.36,(half-.45)*.2,.75],[.38,.05,.2]],6))
  // Buttoned back, leaning away a little.
  k.within(0,.3,-1.1,{rx:-.1},()=>{
   k.loft(velvet,[[0,half-.12,.3],[.9,half-.1,.32],[1.35,half-.24,.3],[1.62,half-.75,.24],[1.72,half-1.5,.12]],5,a=>1+.012*Math.sin(a*30))
   for(let j=0;j<2;j++)for(let i=0;i<7-j;i++)k.ball(brass,(i-(6-j)/2)*.74,.72+j*.44,.33,.055,.055,.04)
  })
  // Rolled arms.
  for(const s of [-1,1]){
   k.within(s*(half-.12),0,.05,{},()=>k.loft(shade,[[0,.3,1.36],[.72,.3,1.36],[.8,.27,1.3]],7))
   k.pole(velvet,s*(half-.12),.86,.05,.34,2.76,{rx:Math.PI/2});k.pole(brass,s*(half-.12),.86,1.45,.2,.04,{rx:Math.PI/2});k.ball(cream,s*(half-.12),.86,1.47,.07,.07,.04)
  }
  // Cushions, and a throw over one arm.
  k.within(-1.55,1.16,-.42,{rx:-.32,rz:.22},()=>{k.loft(0xf2a65a,[[-.36,.3,.08],[-.2,.4,.17],[.2,.4,.17],[.36,.3,.08]],5);k.ball(cream,0,0,.17,.09,.09,.03)})
  k.within(-.86,1.12,-.3,{rx:-.36,rz:-.16},()=>k.loft(0xfff1d2,[[-.3,.26,.08],[-.16,.34,.15],[.16,.34,.15],[.3,.26,.08]],5))
  for(let i=0;i<6;i++)k.within(half-.12,.86,.35+i*.15,{},()=>{const c=i%2?0xe5735a:0xfff1d2;k.box(c,-.02,.36,0,.5,.045,.15);k.box(c,.34,.08,0,.045,.56,.15,{rz:.04});k.box(c,-.34,.1,0,.045,.5,.15,{rz:-.04})})
  // A cat found the warm end.
  k.ball(0xfff6e2,1.35,.95,.2,.42,.22,.3);k.ball(0xe9a35c,1.2,1.04,.16,.24,.15,.22);k.ball(0xfff6e2,1.74,1.02,.36,.19,.17,.17);for(const e of [-1,1])k.cone(0xe9a35c,1.74+e*.1,1.2,.35,.065,.12);k.tube(0xe9a35c,.055,[[.96,.86,.2],[.86,.84,.5],[1.1,.83,.62]],6)
 })
 // Turned feet show below the frame.
 for(const s of [-1,1])for(const z of [-1.5,1.1])k.ball(brass,s*(half-.1),2.9,z,.13,.1,.13)
 // The lamp stands behind the arm.
 k.pole(brass,-half+.55,4.7,-1.45,.05,2.6);const shadeForm=new T.LatheGeometry([[.5,0],[.5,.04],[.3,.56],[.27,.56]].map(([r,y])=>new T.Vector2(r!,y!)),20)
 const lamp=litGlass(new T.Mesh(shadeForm,new T.MeshStandardMaterial({color:0xffe2a4,side:T.DoubleSide})),0xffd98a,.25,1.6);lamp.position.set(-half+.55,5.7,-1.45);g.add(lamp);k.ball(brass,-half+.55,6.3,-1.45,.07)
}
