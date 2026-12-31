import * as T from 'three'
import {ball,both,limb,melt} from '../../parts/soft-form.ts'
import {type Mason,type P3,PI,cos,hypot,sides,sin} from './mason.ts'
import {type Floor,top} from './terrace.ts'
import {leafShape} from './greenery.ts'
import {stream} from './flow.ts'
import {fire} from './fire.ts'

// The phoenix altar: a crag of basalt columns, split by the heat below. Lava
// wells up under the bird's perch and pours into the hearth at its feet.
const basalt=[0x5b4854,0x6a5560,0x4e3e4b,0x745d66],ash=[0x8d777a,0x9b8584,0x7f6b70],gold=0xf0a93c
const ember=0xff7a24,red=0xc92a1e,wine=0x7f1a24
export const lavaFloor:Floor={wall:basalt,kerb:ash,slab:[0x7d6a70,0x88747a,0x725f68],trim:gold,lamp:0xffa246,crystal:[0xff7a35,0xffb04a,0x6b3f5c]}
const perch={x:0,z:-.95,y:top+3.75}

function crag(k:Mason){
 k.as({glow:.9},()=>k.block(ember,0,top,-1.15,6.6,.1,3.3,undefined,.02))
 for(let j=0;j<5;j++)for(let i=-4;i<=4;i++){
  const x=(i+(j%2?.5:0))*.93,z=-2.75+j*.81,far=hypot(x*.86,(z-perch.z)*1.25)
  const h=far<.2?3.75:Math.max(.4,3.55-.92*far+.55*k.roll())
  // Leave the bed of the lava fall and the hearth open.
  if(hypot(x/4.3,(z+1.05)/2.2)>1.02||abs(x)<.6&&z>-.3)continue
  k.as({cap:h>2?.35:.7},()=>k.prism(k.pick(basalt),x,top,z,.51,.49,h,6,{ry:.04*k.roll()},.07))
 }
 // The hearth: a ring of hewn stones round a pool of lava.
 for(let i=0;i<14;i++){const a=-PI*.56+PI*1.12*i/13;k.as({cap:.5},()=>k.block(k.pick(ash),1.72*sin(a),top-.02,1.0+1.42*cos(a),.56,.46+.06*k.roll(),.38,{ry:a},.1))}
 k.as({glow:.8},()=>k.block(ember,0,top,1.05,3,.08,2.2,undefined,.02))
}
const abs=Math.abs
// One feather with the colours of a cooling flame, from quill to tip.
function feather(k:Mason,x:number,y:number,z:number,angle:number,long:number,wide:number,from:number,to:number,o:{lean?:number,droop?:number}={}){
 const a=new T.Color(from),b=new T.Color(to),c=new T.Color()
 k.within(x,y,z,{rz:PI-angle},()=>k.put(leafShape(long,wide,o.droop??.42,4),p=>c.copy(a).lerp(b,Math.min(1,Math.max(0,p.z/long*1.25-.18))).getHex(),0,0,0,{rx:PI/2-.3+(o.lean??0)}))
}
function wing(k:Mason,s:number){
 const bone=new T.CatmullRomCurve3([[.34,1.72,-.02],[1.0,2.45,-.16],[1.75,3.2,-.12],[2.3,3.62,.05]].map(([x,y,z])=>new T.Vector3(x!*s,y!,z!)))
 k.sweep(red,bone.getPoints(3).map(p=>[p.x,p.y,p.z] as P3),u=>.23-.15*u,10,7)
 // Long flight feathers at the back, two shorter coats in front of them.
 for(const [n,long,wide,from,to,z,t0,t1,a0,a1] of [
  [11,2.15,.25,wine,0xff8a2b,-.12,.25,1,2.35,.35],[9,1.35,.21,red,0xffb23e,.02,.12,.96,2.45,.55],[7,.78,.18,0xe04a22,0xffd45e,.13,.06,.9,2.5,.7]
 ] as const)for(let i=0;i<n;i++){
  const u=i/(n-1),p=bone.getPointAt(t0+(t1-t0)*u),a=a0+(a1-a0)*u**.85
  feather(k,p.x,p.y,p.z+z+.012*i,s*a,long*(.72+.42*sin(PI*(.15+.7*u))),wide,from,to)
 }
}
function phoenix(k:Mason){
 const body=melt(.22,ball(0,1.2,.02,.5,.72,.46),ball(0,1.55,.16,.42,.42,.36),limb([[0,1.75,.08],[0,2.2,.02],[0,2.58,.2]],[.3,.2,.2]),ball(0,2.72,.3,.25,.24,.29),both(ball(.2,.72,.04,.2,.34,.24)),ball(0,.78,-.36,.26,.24,.4))
 k.as({gloss:.3},()=>k.clay({form:body,paint:(_x,y,z)=>z>.3&&y<2.05?0xffb03c:y>2.45?0xe8531f:y<.7?0xf08a2c:red,cell:.13},0,0,0))
 // Breast feathers lie over each other like tiles.
 for(let r=0;r<4;r++)for(let i=0;i<4-r%2;i++){const n=4-r%2,x=(i-(n-1)/2)*.2;feather(k,x,1.92-r*.21,.5-.5*x*x-.04*abs(r-1),0,.36,.12,0xf07a22,0xffd66a,{lean:-.42})}
 for(const s of sides){
  wing(k,s)
  k.as({gloss:.9},()=>{k.orb(0x2a1418,s*.2,2.77,.46,[.05,.07,.05],8);k.orb(0xfff2d0,s*.225,2.8,.5,.018,5)})
  k.sweep(gold,[[s*.1,2.88,.52],[s*.22,2.92,.42],[s*.3,3,.24]],u=>.035*(1-.6*u),5,5)
  // Feet: three toes in front and one behind, closed round the rim.
  k.post(gold,s*.2,.08,.08,.07,.09,.5,8)
  for(const [a,l] of [[-.5,.34],[0,.38],[.5,.34],[PI,.26]] as const)k.sweep(gold,[[s*.2,.12,.08],[s*.2+l*.6*sin(a),.13,.08+l*.6*cos(a)],[s*.2+l*sin(a),.02,.08+l*cos(a)]],u=>.055*(1-.55*u),4,5)
 }
 k.as({gloss:.5},()=>k.sweep(gold,[[0,2.74,.5],[0,2.75,.68],[0,2.64,.8]],u=>.12*(1-.93*u),6,7))
 for(let i=0;i<7;i++){const a=(i-3)*.26;feather(k,.05*(i-3),2.88,.12-.02*abs(i-3),a,.95-.1*abs(i-3),.1,0xe04a22,0xffdc6a,{lean:-.25})}
 // Seven tail plumes fall down both sides of the crag, each with an eye.
 for(let i=-3;i<=3;i++){
  const x=i*.5,z=-1.35-.1*abs(i),end:P3=[x*2.1,-1.55+.42*abs(i),z-.35]
  k.sweep((u:number)=>u<.35?red:u<.7?0xe8531f:0xff9a30,[[x*.12,.82,-.6],[x*.6,.95,-1.05],[x*1.4,.1,z-.1],end],u=>.06+.1*sin(PI*u),9,5,.5,true)
  k.within(...end,{rx:.12,rz:-i*.1},()=>{feather(k,0,.3,0,PI,1.05,.24,0xf0701f,0xffd45e,{lean:.3,droop:.1});k.as({gloss:.8,glow:.35},()=>k.orb(0x37b7a5,0,-.28,-.06,[.1,.14,.05],8))})
 }
}
// Two bells of a promise: a flame and a snowflake hang from one beam.
function promise(k:Mason){
 k.within(-3.55,top,2.35,{ry:.35},()=>{
  for(const s of sides)k.block(basalt[1]!,s*.72,0,0,.2,1.75,.2,{rz:s*.05},.04)
  k.block(gold,0,1.72,0,1.85,.14,.24)
  for(const s of sides)k.post(gold,s*.34,1.42,0,.016,.016,.32,5)
  k.as({glow:.5,gloss:.5},()=>k.panel(ember,-.34,1.12,0,.07,[[0,-.3],[.2,-.14],[.17,.08],[.06,.02],[.03,.34],[-.1,.1],[-.19,.06],[-.18,-.16]]))
  k.as({glow:.3,gloss:.7},()=>{for(let i=0;i<3;i++)k.block(0xbdeaff,.34,.86,0,.055,.52,.05,{rz:i*PI/3},.012)})
 })
}
export function lava(k:Mason,group:T.Object3D){
 crag(k)
 k.within(perch.x,perch.y-.04,perch.z,{s:1.32},()=>phoenix(k))
 promise(k)
 for(const [x,z] of [[3.75,2.3],[-4.1,.1],[4.1,-.1]] as const){
  k.prism(basalt[1]!,x,top,z,.42,.3,.72,6,{},.05)
  k.as({gloss:.5},()=>k.lathe(gold,x,top+.7,z,[[.12,0],[.3,.06],[.52,.3],[.56,.4],[.48,.4],[.38,.24],[0,.2]],14))
 }
 const melt=stream()
 melt.sheet(0,[[top+3.05,-.72,.2,.2],[top+2.95,-.35,.26,.15],[top+2.2,-.1,.34,.15],[top+1.2,.06,.42,.3],[top+.36,.3,.55,.8]],6,.16)
 melt.pool(0,top+.34,1.08,1.6,1.25,2.3,24,4)
 const flow=melt.finish(group,'lava-fall',0xd42a06,0xff8a1e,true)
 const burn=fire(group,[{x:3.75,y:top+1,z:2.3,size:.62},{x:-4.1,y:top+1,z:.1,size:.62},{x:4.1,y:top+1,z:-.1,size:.62},{x:0,y:perch.y+3.95,z:perch.z+.15,size:.3,sparks:3}])
 return (t:number)=>{flow(t);burn(t)}
}
