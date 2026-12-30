import * as T from 'three'
import {railJoiner,turned,cut} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'

// Low pieces for the home islands. Every post runs on below the lawn, so a
// fence down a bank still stands in the earth.
const deep=-.5,white=0xfff8ea,wood=0xd9a56e,bark=0xb98352,leaf=0x7fb558,stone=0xe9e1d2
// Leaves and petals this small read the same with a handful of faces.
const bead=(k:Joiner,c:number,x:number,y:number,z:number,w:number,h=w,d=w,fine=0)=>{const g=new T.IcosahedronGeometry(1,fine);g.scale(w,h,d);k.put(g,c,x,y,z);g.dispose()}
const post=(k:Joiner,c:number,x:number,h:number,r:number)=>turned(k,c,x,0,0,[[r,deep],[r,h-.1],[r*1.35,h-.07],[r*1.35,h-.02],[r*.6,h+.05],[0,h+.07]],8)
function picket(k:Joiner){
 const s=new T.Shape([[-.085,-.12],[.085,-.12],[.085,.62],[0,.74],[-.085,.62]].map(([x,y])=>new T.Vector2(x,y)))
 for(const x of [-.8,.8])post(k,white,x,.86,.07)
 for(const y of [.2,.5])k.box(0xf1e6d0,0,y,-.035,1.6,.075,.04)
 for(let i=0;i<6;i++)k.within(-.625+i*.25,0,0,{},()=>cut(k,white,s,-.015,.04,.03))
}
function logs(k:Joiner){
 for(const x of [-.8,.8])turned(k,bark,x,0,0,[[.1,deep],[.095,.82],[.075,.88],[0,.89]],9)
 for(const [y,r] of [[.3,.055],[.62,.06]] as const)k.pole(wood,0,y,0,r,1.6,{rz:Math.PI/2},.05)
}
function dryStone(k:Joiner){
 k.box(0xbdb3a4,0,.02,0,1.56,1.05,.36)
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  const w=.4,x=-.6+i*w+(j%2?.06:-.05)*(i%2?1:-1)
  k.box([stone,0xd9cfbd,0xf1eadc][(i*2+j)%3]!,x,.1+j*.2,0,w-.03,.185,.47+.03*k.roll(),{ry:(k.roll()-.5)*.06},.05)
 }
 k.box(0xf4eee2,0,.655,0,1.62,.09,.5)
 k.box(stone,0,-.25,0,1.6,.5,.42)
}
function hedge(k:Joiner){
 k.box(0x8a5f3c,0,-.15,0,1.4,.5,.3)
 k.box(leaf,0,.5,0,1.58,.78,.44,undefined,.03)
 for(let i=0;i<5;i++)for(const s of [-1,1])bead(k,i%2?0x8cc163:0x74aa50,-.66+i*.33,.55+.12*Math.sin(i*2.4+s),s*.14,.24,.32,.18,1)
 for(let i=0;i<4;i++)bead(k,0x92c86a,-.55+i*.37,.87,0,.25,.11,.22)
 for(const [x,y,s] of [[-.5,.62,1],[.1,.42,1],[.55,.7,1],[-.2,.66,-1],[.4,.45,-1]] as const)bead(k,0xfff0f3,x,y,s*.31,.05)
}
function iron(k:Joiner){
 const c=0x6b7680
 for(const x of [-.8,.8]){k.box(c,x,.25,0,.09,1.55,.09);k.ball(0xe2b257,x,1.07,0,.07)}
 for(const y of [.14,.82])k.box(c,0,y,0,1.6,.05,.045)
 for(let i=1;i<8;i++){k.box(c,-.8+i*.2,.5,0,.03,.8,.03);k.cone(0xe2b257,-.8+i*.2,.95,0,.035,.12)}
}
function bamboo(k:Joiner){
 for(let i=0;i<9;i++){const h=1+.07*Math.sin(i*2.1);k.pole(i%2?0xd8cf83:0xc9c46f,-.8+i*.2,(h+deep)/2,0,.05,h-deep,undefined,.05);k.pole(0xb0a656,-.8+i*.2,.55,0,.055,.03)}
 for(const y of [.28,.8])k.pole(0xb98b52,0,y,.065,.03,1.6,{rz:Math.PI/2})
}
// The two leaves stand open, clear of the way through.
function gate(k:Joiner){
 for(const x of [-1.38,1.38]){
  turned(k,white,x,0,0,[[.11,deep],[.11,1.02],[.15,1.05],[.15,1.12],[.07,1.17],[.1,1.24],[0,1.32]],10)
  k.within(x,0,0,{ry:Math.sign(x)*(Math.PI/2-.12)},()=>{
   const s=-Math.sign(x)
   for(const y of [.2,.72])k.box(white,s*.5,y,.02,.8,.07,.04)
   for(let i=0;i<4;i++)k.box(wood,s*(.2+i*.2),.5,0,.13,.72,.035)
  })
 }
 k.box(0xd9c7a4,0,-.02,0,2.5,.06,.18)
}
function slab(k:Joiner,planks:boolean){
 if(planks){for(let i=0;i<4;i++)k.box([wood,0xe2b27c,0xcf9a63][i%3]!,0,-.01,-.45+i*.3,1.19,.1,.285,undefined,.04);return}
 k.box(0xc9bfae,0,-.03,0,1.19,.12,1.19)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)k.box([stone,0xf3ecdf][(i+j)%2]!,-.295+i*.59,.005,-.295+j*.59,.57,.09,.57,undefined,.03)
}
function planter(k:Joiner){
 k.box(wood,0,.18,0,1.2,.4,.46);k.box(0xe6bb86,0,.37,0,1.24,.05,.5);k.box(0x7a5237,0,.385,0,1.1,.04,.36)
 for(let i=0;i<7;i++){
  const x=-.48+i*.16,z=i%2?.09:-.08,y=.52+.05*(i%3)
  k.pole(0x6fa24b,x,.45,z,.014,.2);bead(k,[0xf58a9b,0xffd062,0xfff2e2][i%3]!,x,y,z,.085,.07,.085);bead(k,leaf,x+.05,.43,z,.09,.05,.07)
 }
}
function topiary(k:Joiner){
 turned(k,0xe7a67e,0,0,0,[[0,-.05],[.21,-.05],[.27,.3],[.3,.31],[.3,.38],[.24,.38],[0,.36]],12)
 k.pole(bark,0,.5,0,.045,.4)
 const g=new T.IcosahedronGeometry(.42,2);k.put(g,leaf,0,1,0,undefined,.02,p=>.92+.08*Math.sin(p.x*9)*Math.cos(p.z*8+p.y*5));g.dispose()
}
function crate(k:Joiner){
 k.box(0xc48f5a,0,.32,0,.64,.62,.64)
 for(const y of [.05,.6])for(const [x,z,w,d] of [[0,.32,.7,.07],[0,-.32,.7,.07],[.32,0,.07,.58],[-.32,0,.07,.58]] as const)k.box(0xe6bb86,x,y,z,w,.11,d)
 for(const x of [-.31,.31])for(const z of [-.31,.31])k.box(0xe6bb86,x,.33,z,.09,.6,.09)
}
function lamp(k:Joiner){
 k.box(stone,0,.02,0,.44,.2,.44);turned(k,0xf1eadc,0,.1,0,[[.12,0],[.09,.08],[.09,.36],[.17,.42],[0,.42]],8)
 k.box(0xffe3a0,0,.6,0,.2,.2,.2)
 for(const x of [-.13,.13])for(const z of [-.13,.13])k.box(stone,x,.6,z,.055,.22,.055)
 turned(k,0xd9cfbd,0,.7,0,[[.27,0],[.25,.05],[.08,.19],[.07,.23],[0,.26]],8)
}
const round=(k:Joiner)=>{turned(k,stone,0,0,0,[[.38,-.1],[.4,.01],[.36,.045],[0,.05]],11);k.ball(0xf6f0e4,.1,.03,.08,.12,.025,.09)}
const makers:Record<number,(k:Joiner)=>void>={0:picket,1:logs,2:dryStone,3:hedge,4:iron,5:bamboo,6:gate,17:lamp,18:k=>slab(k,false),19:k=>slab(k,true),20:round,21:planter,22:topiary,23:crate}
export function lowPiece(code:number){
 const make=makers[code]
 if(!make)return
 const k=railJoiner(701+code);make(k)
 return k.bake('isle-build-'+code)
}
