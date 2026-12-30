import * as T from 'three'
import {joiner,type Joiner} from '../../parts/house-kit.ts'
import {atelierMesh,type Part} from '../../atelier/atelier.ts'
import {rodLooks,visiting} from '../../fishing/gear/fishing-gear-look.ts'
import {rods} from '../../../world/fishing/gear/fishing-rods.ts'
import {starterGear,type Gear} from '../../../world/fishing/gear/fishing-gear.ts'
import {tackle} from '../../../world/fishing/gear/fishing-kit.js'
import {tackles,wornTackle,type Charm,type Paint} from '../../../world/far-isles/life/gear.ts'
import type {IslesLog} from '../../../world/far-isles/life/log.js'

// The same rods, floats and reels in your hands on the far islands, repainted
// and dressed with a charm of the place that sold them.
export const guest=100
let seed=8100
const ink=0x2f2632,white=0xfffdf6
const bake=(draw:(k:Joiner)=>void)=>{const k=joiner(++seed);draw(k);const m=k.bake('isle-tackle');m.castShadow=false;return m}
// Small enough to hang from a handle: about five centimetres across.
const charms:Record<Charm,(k:Joiner)=>void>={
 book:k=>{k.box(0x3f73b8,0,0,0,.075,.09,.03);k.box(white,.006,0,0,.07,.08,.02);k.box(0xf2b632,.02,.01,.016,.012,.07,.004)},
 cap:k=>{k.box(0x2a2f52,0,.02,0,.1,.012,.1,{ry:.78});k.pole(0x2a2f52,0,0,0,.034,.035);k.tube(0xf3cf6a,.005,[[0,.028,0],[.05,.024,.02],[.055,-.03,.022]]);k.ball(0xf3cf6a,.055,-.035,.022,.01,.016,.01)},
 blossom:k=>{for(let i=0;i<5;i++){const a=i*1.257;k.ball(0xffb6cc,Math.sin(a)*.03,Math.cos(a)*.03,0,.024,.024,.009)}k.ball(0xffd45e,0,0,.007,.013,.013,.008)},
 bear:k=>{k.ball(0x8a5a3a,0,0,0,.042,.038,.034);for(const s of [-1,1]){k.ball(0x8a5a3a,s*.03,.032,0,.016,.016,.01);k.ball(ink,s*.015,.006,.031,.005,.006,.004)}k.ball(0xe8c79a,0,-.012,.03,.017,.013,.01);k.ball(ink,0,-.007,.04,.006,.004,.004)},
 star:k=>{for(let i=0;i<5;i++){const a=i*1.257;k.cone(0xffd84d,Math.sin(a)*.026,Math.cos(a)*.026,0,.017,.036,{rz:-a})}k.ball(0xffd84d,0,0,0,.022,.022,.012)},
 clip:k=>k.tube(0x9aa4b4,.006,[[-.018,.04,0],[-.018,-.03,0],[.018,-.03,0],[.018,.03,0],[-.004,.03,0],[-.004,-.015,0]]),
 neon:k=>{k.tube(0x54e6dc,.008,[[-.035,-.03,0],[0,.04,0],[.035,-.03,0],[-.035,-.03,0]]);k.ball(0xff5fa8,0,-.005,0,.012)},
 bolt:k=>{k.box(0xffd84d,.01,.022,0,.02,.05,.014,{rz:-.5});k.box(0xffd84d,-.01,-.022,0,.02,.05,.014,{rz:-.5});k.box(0xffd84d,0,0,0,.045,.014,.014,{rz:.2})},
 ticket:k=>{k.box(0x3f9a8c,0,0,0,.085,.055,.008);k.box(0xffd45e,0,.012,0,.086,.01,.009);k.box(white,-.02,-.012,0,.03,.012,.0095)},
 cone:k=>{k.cone(0xf07a32,0,.01,0,.03,.08);k.box(0xf07a32,0,-.03,0,.07,.01,.07);k.pole(white,0,.004,0,.0205,.014)},
 chip:k=>{k.box(0x3a4250,0,0,0,.05,.075,.03);[0xff5a4a,0xffc23a,0x5fd38a].forEach((c,i)=>k.ball(c,0,.022-i*.022,.016,.009,.009,.005))},
 moon:k=>{k.ball(0xc9d3e6,0,0,0,.036);for(let i=0;i<7;i++){const a=i*.9;k.box(i%2?0xff9ad8:0x9fe6f0,Math.sin(a)*.034,((i%3)-1)*.016,Math.cos(a)*.034,.013,.013,.004,{ry:a})}}
}
/** Leans every colour of a model of 꾸익섬 towards the paint, light for light. */
function repaint(part:Part,paint:Paint){
 const mesh=atelierMesh(part),g=mesh.geometry.clone(),c=g.getAttribute('color'),from=new T.Color(),to=new T.Color(),seen=new Map<string,number>()
 for(let i=0;i<c.count;i++){
  from.fromBufferAttribute(c,i);const hsl={h:0,s:0,l:0};from.getHSL(hsl)
  const key=hsl.s<.12?'plain':String(Math.round(hsl.h*6)),n=seen.get(key)??seen.set(key,seen.size).get(key)!
  if(key==='plain')continue
  to.setHex(paint[n%2?2:0]!).multiplyScalar(.72+hsl.l*.7);c.setXYZ(i,Math.min(1,to.r),Math.min(1,to.g),Math.min(1,to.b))
 }
 mesh.geometry=g;return mesh
}
function floater(p:Paint,charm:Charm){return ()=>{
 const g=new T.Group(),[top,low,band,tip]=p
 g.add(bake(k=>{
  k.loft(low!,[[-.17,0.015,0.015],[-.14,0.05,0.05],[-.09,0.09,0.09],[-.03,0.1175,0.1175],[0,0.12,0.12]],2);k.loft(band!,[[0,0.12,0.12],[.004,0.126,0.126],[.02,0.126,0.126],[.024,0.12,0.12]],2);k.loft(top!,[[.02,0.12,0.12],[.06,0.111,0.111],[.1,0.085,0.085],[.13,0.045,0.045],[.145,0.015,0.015]],2);k.pole(tip!,0,.2,0,.008,.12);k.ball(tip!,0,.265,0,.017);k.tube(0xf0b04a,.005,[[0,-.165,0],[.016,-.185,0],[0,-.202,0],[-.016,-.185,0],[0,-.165,0]])
 }))
 const c=bake(charms[charm]);c.position.set(0,.335,0);c.scale.setScalar(1.7);g.add(c);return g
}}
const lump=(p:Paint)=>()=>bake(k=>{k.ball(p[0],0,0,0,.038,.032,.034);k.ball(p[1],.012,.018,.012,.018,.012,.016);k.ball(p[2],-.018,.006,.018,.012);k.ball(p[3],.008,-.018,.024,.009)})
let ready=false
function prepare(){
 if(ready)return;ready=true
 tackles.forEach((t,i)=>{
  const n=guest+i,[blank,tip,wrap,ringColor,band]=t.paint
  if(t.slot==='float')visiting.set('float'+n,floater(t.paint,t.charm))
  if(t.slot==='bait')visiting.set('bait'+n,lump(t.paint))
  if(t.slot==='reel')visiting.set('reel'+n,()=>repaint(('reel_'+tackle.reel[t.base]!.id) as Part,t.paint))
  if(t.slot!=='rod')return
  const like=rodLooks[t.base]!
  rodLooks[n]={...like,blank,tip,wrap,guide:ringColor,...(band===undefined?{}:{band}),bamboo:false,girth:like.girth}
  visiting.set('rod'+n,()=>{const g=new T.Group(),c=bake(charms[t.charm]);g.add(repaint(('grip_'+rods[t.base]!.id) as Part,t.paint));c.position.set(.075,-.16,.05);c.scale.setScalar(1.35);g.add(c);return g})
 })
}
/** What is in hand: the island's own pieces first, and one's gear from home for the rest. */
export function heldGear(log:IslesLog,home:Gear=starterGear):Gear{
 prepare();const at=(slot:'rod'|'float'|'reel'|'bait')=>{const t=wornTackle(log,slot);return t?guest+tackles.indexOf(t):home[slot]}
 return {...home,rod:at('rod'),float:at('float'),reel:at('reel'),bait:at('bait')}
}
/** One piece on its own, laid out for its photograph in the shop. */
export function tackleShow(id:string){
 prepare();const i=tackles.findIndex(t=>t.id===id),t=tackles[i]!,g=new T.Group(),made=visiting.get(t.slot+(guest+i))!()
 g.add(made);if(t.slot!=='rod')return g
 const [blank,tip,wrap,,band]=t.paint
 g.add(bake(k=>{for(let j=0;j<9;j++)k.pole(j===8?tip:band!==undefined&&j%2?band:blank,0,.31+j*.075,0,.03-j*.0018,.076);for(const y of [.36,.6,.84])k.pole(wrap,0,y,0,.034,.03)}))
 g.rotation.z=-.55;const o=new T.Group();o.add(g);return o
}
