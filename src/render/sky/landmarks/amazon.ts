import * as T from 'three'
import {ball,carveOut,melt,both,limb,block as slab} from '../../parts/soft-form.ts'
import {type Mason,type P3,PI,sin,cos,sides} from './mason.ts'
import {type Floor,top} from './terrace.ts'
import {stream} from './flow.ts'
import {blossom,bush,rosette,vine} from './greenery.ts'

// The jade falls: a stepped temple the forest has taken back. Water springs
// under the shrine, leaves through the mouth of a jade face and drops over two
// ledges into a basin.
const stone=[0xc9c3a0,0xb7b38f,0xd5cfae,0xa9a986],dark=[0x7f8369,0x8b8e72,0x74785f],jade=0x3fae8b,deep=0x1f7a66,gold=0xf0b741
const leaf=[0x3f8f3a,0x5fae44,0x2f7a3c],banana=[0x4fa83f,0x3c9440,0x6cbf4b]
export const amazonFloor:Floor={wall:dark,kerb:stone,slab:[0xbdb894,0xc8c29f,0xaeab88],trim:gold,lamp:0xffd98a,leaf}
// Half width, half depth and height of each step.
const steps=[[4.25,2.75,1.35],[3.45,2.25,1.35],[2.7,1.8,1.3],[2.05,1.4,1.15]] as const,mid=-.55
const levels=steps.map((_,i)=>top+steps.slice(0,i).reduce((n,s)=>n+s[2],0)),shrine=top+steps.reduce((n,s)=>n+s[2],0)

function tier(k:Mason,i:number){
 const [w,d,h]=steps[i]!,y=levels[i]!,rows=2,tall=(h-.24)/rows
 k.block(0x5b6350,0,y,mid,w*2-.12,h-.1,d*2-.12,undefined,.02)
 for(const [half,out,ry] of [[w,d,0],[w,d,PI],[d,w,PI/2],[d,w,-PI/2]] as const)k.within(0,0,mid,{ry},()=>{
  const n=Math.max(3,Math.round(half*2/.95)),size=half*2/n
  for(let r=0;r<rows;r++)for(let j=0;j<n;j++)k.tile(k.pick(r?stone:dark),(j+.5+(r%2?.12:-.12))*size-half,y+(r+.5)*tall,out+.03*k.roll(),size-.035,tall-.035,{rx:PI/2},.1)
  const m=Math.max(3,Math.round(half*2/1.75)),long=(half*2+.24)/m
  k.as({cap:1},()=>{for(let j=0;j<m;j++)k.block(k.pick(stone),(j+.5)*long-half-.12,y+h-.26,out-.12,long-.03,.27,.52,undefined,.08)})
 })
 k.as({cap:1},()=>k.block(stone[1]!,0,y+h-.12,mid,w*2-.6,.1,d*2-.6))
}
function face(k:Mason){
 // One jade carving: brow, broad nose, cheeks and an open mouth.
 const open=melt(.2,ball(0,-.62,.55,.62,.36,.8),ball(0,-.62,.1,.5,.3,.8))
 const form=carveOut(melt(.16,slab(0,-.05,0,1.16,1.08,.3,.3),both(ball(.62,-.28,.26,.42,.36,.26)),both(limb([[.12,.42,.36],[.55,.52,.36],[.98,.3,.24]],[.14,.17,.12])),
  ball(0,-.02,.42,.24,.3,.26),both(ball(.18,-.12,.42,.15,.13,.18)),both(limb([[.1,-.26,.4],[.62,-.3,.4],[.84,-.6,.32],[.6,-.96,.36],[0,-1.05,.4]],[.09,.1,.11,.12,.13]))),open,.08)
 k.as({gloss:.55,cap:.42},()=>k.clay({form,paint:(x,y,z)=>open(x,y,z)<.06?0x145447:z>.42?0x59c39f:jade,cell:.19},0,5.05,1.42,{s:1.12}))
 for(const s of sides){
  // Eyes shut, listening to the water.
  k.sweep(0x145447,[[s*.22,5.3,1.9],[s*.36,5.19,1.95],[s*.54,5.18,1.95],[s*.72,5.31,1.86]],u=>.05*sin(PI*(.12+.76*u)),8,5)
  // Gold ear plugs, set into the stone on both sides.
  k.as({gloss:.75},()=>{k.ring(gold,s*1.5,4.75,1.55,.24,.09,{},16);k.orb(jade,s*1.5,4.75,1.55,[.17,.17,.12],10);k.gem(gold,s*1.5,4.3,1.58,.1,.2,.08)})
 }
 // A feather crown fans out behind the brow.
 for(let i=-4;i<=4;i++)k.within(0,5.3,1.2,{rz:-i*.27},()=>{
  k.as({gloss:.3},()=>k.panel(i%2?deep:0x56b78f,0,.85,-.02*Math.abs(i),.14,[[-.12,0],[-.2,.55],[0,.95-.04*Math.abs(i)],[.2,.55],[.12,0]]))
  k.as({gloss:.75},()=>k.orb(gold,0,1.38-.02*Math.abs(i),.09,.09,8))
 })
}
function house(k:Mason){
 const y=shrine
 for(const x of [-1.45,1.45])for(const z of [.55,-1.55]){
  k.lathe(k.pick(stone),x,y,z,[[.36,0],[.36,.16],[.25,.26],[.23,1.5],[.34,1.62],[.34,1.76],[0,1.76]],12)
  k.as({gloss:.7},()=>k.ring(gold,x,y+.42,z,.245,.035,{rx:PI/2},10))
  k.as({gloss:.5},()=>k.ring(jade,x,y+1.36,z,.245,.045,{rx:PI/2},10))
 }
 // Two courses of roof, each with its own lip, then a carved comb on the ridge.
 for(const [w,d,h,up] of [[4.1,3.1,.34,1.74],[3.5,2.5,.4,2.07],[2.5,1.6,.36,2.46]] as const)k.as({cap:1},()=>{
  const n=Math.round(w/1.1);for(let i=0;i<n;i++)k.block(k.pick(stone),(i+.5)*w/n-w/2,y+up,-.5,w/n-.02,h,d,undefined,.1)
 })
 k.as({gloss:.7},()=>{for(let i=-3;i<=3;i++)k.gem(i%2?gold:jade,i*.5,y+1.91,1.07,.1,.13,.05)})
 k.as({cap:.8},()=>{for(const [x,h] of [[-.85,.75],[-.45,1.1],[0,1.3],[.45,1.1],[.85,.75]] as const)k.block(k.pick(stone),x,y+2.8,-.5,.4,h,.5,undefined,.1)})
 k.as({gloss:.75},()=>k.lathe(gold,0,y+4.08,-.5,[[.16,0],[.3,.06],[.2,.16],[.34,.42],[.3,.46],[.12,.3],[0,.3]],12))
 k.as({gloss:.85,glow:.45},()=>{k.post(0x57d3a5,0,y+4.35,-.5,.12,.42,.42,6);k.post(0x7be6bd,0,y+4.77,-.5,.42,.06,.6,6)})
 // The spring inside, on its own foot.
 k.lathe(stone[2]!,0,y,-.5,[[.5,0],[.5,.1],[.2,.2],[.2,.5],[.55,.72],[.6,.84],[.46,.84],[.3,.74],[0,.74]],14)
}
function basin(k:Mason){
 for(let i=0;i<13;i++){
  const a=-PI/2+PI*i/12,x=1.95*sin(a),z=1.72+1.42*cos(a)
  k.as({cap:.75},()=>k.block(k.pick(stone),x,top-.02,z,.57,.42+.05*k.roll(),.36,{ry:a},.1))
 }
 k.block(0x47604f,0,top,2.3,3.4,.06,1.9,undefined,.02)
 for(const s of sides)k.within(s*1.62,top+.4,2.78,{ry:s*.7,s:.42},()=>{
  // Stone frogs keep watch on the rim.
  const frog=melt(.2,ball(0,.42,0,.62,.46,.6),ball(0,.72,.38,.5,.32,.4),both(ball(.3,1.0,.36,.18,.2,.18)),both(ball(.58,.22,-.08,.26,.24,.46)),both(ball(.36,.1,.6,.15,.1,.2)))
  k.as({cap:.35,gloss:.25},()=>k.clay({form:frog,paint:(_x,y,z)=>z>.7&&y>.6&&y<.68?0x46705a:0x8fb58c,cell:.29},0,0,0))
  for(const e of sides)k.as({gloss:.8},()=>k.orb(0x24322c,e*.32,1.06,.52,.09,7))
 })
 for(const [x,z,r] of [[-.98,2.62,.24],[1.12,2.35,.2],[-1.28,2.2,.16]] as const){k.lathe(0x5fae44,x,top+.31,z,[[0,.0],[r,.02],[r*1.08,.05]],10);if(r>.2)blossom(k,0xffb6cf,0xffe08a,x+.05,top+.36,z,.13)}
}
function wild(k:Mason){
 const crown={low:0x2c7236,mid:0x4fa43f,high:0x93d050,leaf:.58,wide:.62,density:.34}
 bush(k,31,[[0,.42,0,.72,.52],[.75,.3,.2,.5,.38]],crown,-3.65,levels[1]!,1.75)
 bush(k,32,[[0,.4,0,.62,.5],[-.55,.25,.35,.42,.32]],crown,2.9,levels[2]!,1.15)
 bush(k,33,[[0,.3,0,.7,.42],[.72,.18,.3,.46,.3]],crown,-1.4,shrine+2.45,-.2)
 rosette(k,banana,3.75,levels[1]!,1.35,{count:7,long:2.2,wide:.36,droop:.5,lift:.95,steps:4})
 rosette(k,banana,-3.1,levels[2]!,.95,{count:6,long:1.6,wide:.28,droop:.55,lift:.9,steps:4})
 rosette(k,leaf,-2.35,levels[1]!,2.02,{count:7,long:.8,wide:.1,droop:.6,lift:.5,steps:3})
 rosette(k,leaf,2.35,top,2.7,{count:7,long:.9,wide:.12,droop:.6,lift:.55,steps:3})
 rosette(k,leaf,-3.2,top,2.6,{count:7,long:1,wide:.13,droop:.6,lift:.55,steps:3})
 const hang=[0x4f9f3f,0x6cbf4b,0x3a8a3c]
 vine(k,0x4c6b35,hang,[[-1.9,shrine+2.1,.95],[-2.25,shrine+1.95,1.15],[-2.35,shrine+1,1.2],[-2.3,shrine-.2,1.3]],10,.2)
 vine(k,0x4c6b35,hang,[[1.7,shrine+2.1,1.0],[2.1,shrine+1.9,1.15],[2.2,shrine+1.2,1.15],[2.15,shrine+.5,1.2]],8,.2)
 vine(k,0x4c6b35,hang,[[2.75,levels[3]!,1.15],[2.95,levels[3]!-.1,1.45],[3,levels[2]!+.2,1.5]],6,.2)
 vine(k,0x4c6b35,hang,[[-3.5,levels[2]!,1.3],[-3.65,levels[2]!-.1,1.85],[-3.6,levels[1]!+.4,1.9]],5,.2)
 // Roots step down the back wall, resting on every ledge.
 for(const [x,b,n] of [[-1.5,-3.3,4],[-.7,-1.2,3],[1.2,2.7,4]] as const){
  const way:P3[]=[[x*.7,shrine+.06,-1.6]]
  for(let i=3;i>3-n;i--){const [,d,h]=steps[i]!,back=mid-d,t=(4-i)/n,u=x+(b-x)*t;way.push([u-(b-x)*.12,levels[i]!+h+.06,back-.06],[u,levels[i]!+h-.3,back-.2],[u+(b-x)*.06,levels[i]!+.12,back-.16])}
  k.sweep(0x8a7350,way,u=>.1+.07*u,way.length*2,5)
 }
 for(const [x,y,z] of [[-3.3,levels[1]!+.78,2.15],[-3.95,levels[1]!+.62,1.9],[3.05,levels[2]!+.72,1.55]] as const)blossom(k,0xff8fb4,0xfff0b0,x,y,z,.2,0,.8)
}
export function amazon(k:Mason,group:T.Object3D){
 for(let i=0;i<4;i++)tier(k,i)
 face(k);house(k);basin(k);wild(k)
 // Little way stones of the story: follow the water home.
 for(const s of sides)k.within(s*4.35,top,2.5,{ry:-s*.35},()=>{
  k.as({cap:.8},()=>k.block(stone[0]!,0,0,0,.62,1.25,.34,{rz:s*.04},.12))
  k.as({gloss:.6,glow:.15},()=>{for(let i=0;i<3;i++)k.sweep(jade,[[-.18,.3+i*.26,.175],[-.06,.38+i*.26,.18],[.06,.3+i*.26,.18],[.18,.38+i*.26,.175]],()=>.03,6,3)})
 })
 const water=stream(),z1=mid+steps[1]![1],z0=mid+steps[0]![1]
 water.sheet(0,[[4.5,1.2,.46,.1],[4.46,1.9,.5,.2],[4.05,2.12,.54,.45],[levels[2]!+.12,2.22,.62,.95]],8)
 water.sheet(0,[[levels[2]!+.12,z1-.5,.7,.5],[levels[2]!+.1,z1+.12,.8,.4],[levels[2]!-.35,z1+.3,.84,.4],[levels[1]!+.1,z1+.42,.92,1]],8)
 water.sheet(0,[[levels[1]!+.12,z0-.45,1,.5],[levels[1]!+.1,z0+.12,1.08,.4],[levels[1]!-.4,z0+.32,1.1,.4],[top+.3,z0+.44,1.16,1]],10)
 water.pool(0,top+.3,1.9,1.86,1.3,2.4)
 return water.finish(group)
}
