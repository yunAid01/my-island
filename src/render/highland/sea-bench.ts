import type * as T from 'three'
import {personAngles,petAngles,seaAt,seaBench,seaLamps,seaTerrace} from '../../world/homestead/sea-bench.ts'
import {blue,brass,lampPost,lamps,stone,turned} from '../harbor-town/masonry.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'

const wood=[0xd8ab77,0xc79361,0xd0a06a],leaf=[0x6f9f4a,0x86b257],petal=[0xffffff,0x67a6dd,0xf3c65c]
const around=(k:Joiner,a:number,r:number,y:number,build:()=>void)=>{const [x,z]=seaAt(a,r);k.within(x,y,z,{ry:a},build)}
// Rings of white harbour stone about a compass rose, with a wave of blue tiles.
function terrace(k:Joiner){
 const {x,z,r,y}=seaTerrace
 k.pole(stone.shade,x,y-.31,z,r,.6)
 for(const [i,inner] of [1.62,2.4,3.18].entries()){
  const middle=inner+.39,n=Math.round(middle*Math.PI*2/1.05)
  for(let j=0;j<n;j++)around(k,(j+(i%2)/2)*Math.PI*2/n,middle,y-.05,()=>k.box([stone.warm,stone.white,stone.cool][(i+j*2)%3]!,0,0,0,middle*Math.PI*2/n-.03,.1,.75,undefined,.03))
 }
 for(let j=0;j<62;j++)around(k,j*Math.PI/31,4.14+.07*Math.sin(j*Math.PI*18/31),y-.028,()=>k.box(j%6?blue.roof:brass,0,0,0,.33,.06,.15,{ry:.3*Math.cos(j*Math.PI*18/31)}))
 for(let j=0;j<28;j++)around(k,j*Math.PI/14,4.6,y-.06,()=>k.box(stone.white,0,0,0,4.6*Math.PI/14-.03,.13,.5,undefined,.02))
 for(let i=0;i<16;i++){const l=i%2?.6:i%4?.92:1.3;around(k,i*Math.PI/8,l/2+.16,y,()=>k.box(i%2?brass:i%4?blue.light:blue.deep,0,0,0,i%2?.13:.22,.024,l))}
 // The strip in front, where the feet rest.
 for(let j=-9;j<=9;j++)around(k,j*.095,5.72,y-.31,()=>k.box(stone.shade,0,0,0,.6,.6,1.7))
 for(let j=-8;j<=8;j++)for(const row of [0,1])around(k,(j+row*.5-.25)*.105,5.32+row*.92,y-.3,()=>k.box([stone.white,stone.warm,stone.cool][(j+9+row)%3]!,0,0,0,(5.32+row*.92)*.105-.02,.6,.9,undefined,.02))
}
function seat(k:Joiner){
 const {r,half,top}=seaBench,n=12,step=2*half/n
 for(let i=0;i<=4;i++)around(k,-half+i*half/2,r,0,()=>{
  k.box(stone.white,0,.19,0,.26,.4,.62,undefined,.02);k.box(blue.deep,0,.72,-.36,.09,.62,.07,{rx:-.14})
 })
 for(let i=0;i<n;i++)around(k,-half+(i+.5)*step,r,0,()=>{
  for(const d of [-.25,-.085,.08,.245])k.box(wood[(i+Math.round(d*6)+3)%3]!,0,top-.075,d,(r+d)*step+.012,.07,.145)
  k.box(blue.roof,0,.72,-.375,(r-.37)*step+.012,.14,.05,{rx:-.14});k.box(wood[i%3]!,0,.93,-.405,(r-.4)*step+.012,.13,.055,{rx:-.14})
 })
 // A round white post with a blue cap at either end, like the quay's.
 for(const s of [-1,1])around(k,s*(half+.045),r,0,()=>{k.box(stone.white,0,.42,-.05,.34,.9,.78,undefined,.03);k.box(blue.roof,0,.9,-.05,.42,.1,.86);k.ball(brass,0,1.02,-.05,.08)})
 for(const a of personAngles)around(k,a,r,top-.02,()=>k.ball(blue.light,0,0,.02,.33,.06,.29))
 for(const a of petAngles)around(k,a,r,top-.02,()=>k.ball(0xfff1d6,0,0,.02,.29,.055,.27))
}
function pots(k:Joiner){
 for(const s of [-1,1])around(k,s*1.24,seaBench.r,0,()=>{
  turned(k,stone.white,0,0,0,[[.0,0],[.3,0],[.42,.42],[.47,.46],[.47,.54],[.38,.54],[.36,.48],[0,.48]],18)
  for(let j=0;j<7;j++){const a=j*2.4,d=j?.2:0;k.ball(leaf[j%2]!,d*Math.cos(a),.62+.05*(j%3),d*Math.sin(a),.17,.15,.17)}
  for(let j=0;j<9;j++){const a=j*2.4+.6,d=.1+.028*j;k.ball(petal[j%3]!,d*Math.cos(a),.8-.018*j,d*Math.sin(a),.06,.045,.06)}
 })
}
export function seaBenchTerrace(root:T.Object3D){
 const k=joiner(613),glow=lamps()
 terrace(k);seat(k);pots(k)
 for(const [x,z] of seaLamps)lampPost(k,glow,x,z)
 // The bench is too low to hide anybody, so its back stays whole behind whoever sits there.
 const mesh=k.bake('sea-bench'),paint=Object.create(mesh.material) as typeof mesh.material;paint.name='sea-bench-paint';mesh.material=paint
 root.add(mesh);glow.light(root)
}
