import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {disc,hoop,panes,railJoiner,turned} from '../island-rail/parts.ts'
import {busName,stationNames} from '../../world/island-bus/stand.ts'
import {terminal,terminalBench,terminalLamps} from '../../world/island-bus/terminal.ts'
import {cover} from '../people/walker-window.ts'
import {shell} from './model.ts'
import {routeMap} from './route-map.ts'
import {signFace} from './sign.ts'

// The bus terminal wears the colours of the buses: a soft yellow roof like
// theirs on cream walls, a booth with a counter and a nook to wait in.
const yolk=0xffc83d,butter=0xffe08a,milk=0xfff6e0,cocoa=0x6b4a3a,oak=0xb98455,seat=0x4f9c93,blush=0xf59a7e,leaf=[0x7fa653,0x6b9548,0x94b863]
const {wide:w,deep:d,booth:b}=terminal,wall=2.3,thick=.14,sill=.98,lintel=1.98
function walls(k:Joiner){
 // Paved floor, flush with the forecourt, on a stone edge.
 k.box(0xcdbfa6,0,.0,.05,w*2+.5,.14,d*2+.5,undefined,0)
 for(let i=0;i<8;i++)for(let j=0;j<5;j++)k.box((i+j)%2?0xe9d9ba:0xdfcaa5,(i-3.5)*.77,.055,(j-2)*.72+.05,.74,.05,.69,undefined,.04)
 const side=(x:number,z:number,long:number,ry:number)=>k.within(x,0,z,{ry},()=>{
  k.box(milk,0,wall/2+.05,0,long,wall,thick,undefined,.01)
  // Boards below the waist and a yellow rail over them, inside and out.
  for(const e of [-1,1]){const n=Math.round(long/.3);for(let i=0;i<n;i++)k.box(butter,((i+.5)/n-.5)*long,.5,e*(thick/2+.015),long/n-.02,.84,.04,undefined,.05)
   k.box(cocoa,0,.13,e*(thick/2+.03),long,.12,.05,undefined,0);k.box(yolk,0,.95,e*(thick/2+.03),long,.08,.07,undefined,0)}
 })
 side(0,-d,w*2,0);side(-w,-.2,d*2-.4,Math.PI/2);side(w,-.2,d*2-.4,Math.PI/2);side(b,-.2,d*2-.4,Math.PI/2)
 // Front of the booth, open above the counter.
 const x=(b-w)/2,long=b+w,z=d-.4
 k.within(x,0,z,{},()=>{
  k.box(milk,0,sill/2+.03,0,long,sill,thick);k.box(milk,0,(lintel+wall)/2+.05,0,long,wall-lintel+.1,thick)
  for(const s of [-1,1])k.box(milk,s*(long/2-.17),1.5,0,.34,1.1,thick)
  const n=7;for(let i=0;i<n;i++)k.box(butter,((i+.5)/n-.5)*long,.5,thick/2+.015,long/n-.02,.84,.04,undefined,.05)
  k.box(cocoa,0,.13,thick/2+.03,long,.12,.05,undefined,0)
  k.box(oak,0,sill+.03,.12,long-.44,.08,.5);for(const s of [-1,1])k.box(cocoa,s*.6,sill-.12,.2,.07,.22,.2)
  for(const s of [-1,1])k.box(cocoa,s*(long/2-.33),1.5,.05,.07,1,.16);k.box(cocoa,0,lintel,.05,long-.58,.08,.16)
  // Striped awning on two arms.
  const n2=9;for(let i=0;i<n2;i++)k.box(i%2?milk:yolk,((i+.5)/n2-.5)*(long-.1),lintel+.13,.36,(long-.1)/n2,.045,.66,{rx:.42},0)
  k.valance([yolk,milk],0,lintel-.01,.665,long-.1,n2,.13)
  for(const s of [-1,1])k.tube(cocoa,.02,[[s*(long/2-.12),lintel-.25,.07],[s*(long/2-.12),lintel-.08,.4],[s*(long/2-.12),lintel+.02,.62]],5)
 })
 for(const p of [w,b,-w]){k.box(0x9b8f7c,p,.12,d+.02,.3,.2,.3);k.box(oak,p,1.27,d+.02,.15,2.2,.15);k.box(cocoa,p,2.3,d+.02,.24,.12,.24)
  k.tube(oak,.045,[[p,1.95,d-.02],[p,2.2,d-.18],[p,2.33,d-.42]],6)}
 k.box(cocoa,0,2.41,d+.02,w*2+.3,.14,.18)
}
function roof(k:Joiner){
 shell(k,milk,w+.42,d+.52,.62,2.44,2.62,.06);shell(k,yolk,w+.36,d+.46,.6,2.58,3.3,.42)
 shell(k,butter,w-.55,d-.45,.45,3.18,3.42,.12)
 // A board on the ridge with the round face of the bus over it.
 for(const s of [-1,1])k.box(cocoa,s*1.25,3.3,d-.25,.1,.6,.1)
 k.box(cocoa,0,3.62,d-.25,3.3,.66,.12)
 for(const s of [-1,1])k.box(yolk,s*1.7,3.62,d-.25,.12,.74,.17)
 disc(k,cocoa,0,4.18,d-.27,.4,.16);disc(k,milk,0,4.18,d-.24,.345,.16)
 for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(cocoa,Math.sin(a)*.28,4.18+Math.cos(a)*.28,d-.155,i%3?.018:.03,i%3?.04:.06,.012,{rz:-a},0)}
 k.box(cocoa,-.055,4.225,d-.15,.035,.15,.014,{rz:.87},0);k.box(cocoa,.07,4.25,d-.148,.026,.2,.014,{rz:-.78},0);disc(k,yolk,0,4.18,d-.15,.035,.03)
}
function planter(k:Joiner,x:number,z:number,long:number){
 k.box(oak,x,.2,z,long,.46,.34);k.box(cocoa,x,.44,z,long+.06,.05,.4)
 const n=Math.round(long/.17);for(let i=0;i<n;i++){
  const u=x+((i+.5)/n-.5)*(long-.1),v=z+.07*Math.sin(i*2.4),h=.56+.07*Math.sin(i*1.7)
  k.ball(leaf[i%3]!,u,h-.06,v,.12,.1,.12)
  for(let j=0;j<5;j++)k.ball([blush,milk,yolk][i%3]!,u+.055*Math.sin(j*1.257),h+.055,v+.055*Math.cos(j*1.257),.036,.018,.036)
  k.ball(i%3===2?milk:yolk,u,h+.068,v,.028,.02,.028)
 }
}
function nook(k:Joiner){
 k.box(cocoa,terminalBench.x,1.68,-d+thick/2+.02,1.98,1.13,.05,undefined,0)
 // Slatted bench; the seat top is half a metre up, like every bench outside.
 const {x,z,half}=terminalBench
 for(const y of [-.16,0,.16])k.box(oak,x,.52,z+y,half*2,.06,.14,undefined,.06)
 for(const y of [.78,.98])k.box(oak,x,y,z-.3,half*2,.13,.05,{rx:-.1},.06)
 for(const s of [-1,0,1]){k.box(cocoa,x+s*(half-.15),.29,z,.08,.42,.44);k.box(cocoa,x+s*(half-.15),.72,z-.33,.07,.62,.06,{rx:-.1})}
 k.box(seat,x-half+.24,.66,z-.16,.36,.3,.12,{rx:-.3,rz:.12});k.box(blush,x+half-.24,.66,z-.16,.34,.29,.12,{rx:-.28,rz:-.1})
 // Somebody's luggage waits by the wall.
 k.box(0xa5673f,2.42,.33,-.35,.26,.46,.62);for(const s of [-1,1])k.box(yolk,2.42,.33,-.35+s*.18,.275,.475,.06,undefined,0)
 k.tube(cocoa,.02,[[2.42,.56,-.46],[2.42,.65,-.42],[2.42,.65,-.28],[2.42,.56,-.24]],5)
 k.box(seat,2.4,.67,-.36,.22,.2,.4)
}
// Smooth like the roofs of the buses, without the grain of timber.
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.55})
export function busTerminal(){
 const root=new T.Group(),k=railJoiner(733),lamps=panes();root.name='bus-terminal'
 walls(k);nook(k);planter(k,-(w-b)/2-.55,d-.12,1.9);k.within(w+.32,-.05,-.2,{ry:Math.PI/2},()=>planter(k,0,0,1.6))
 // Two lamps: one in the booth, one in the waiting room.
 for(const [x,z] of [[-.12,.4],[(b-w)/2,.25]] as const){k.pole(cocoa,x,2.34,z,.014,.34);k.cone(yolk,x,2.16,z,.2,.16);lamps.add(new T.SphereGeometry(.12,12,8),x,2.05,z)}
 for(const [x,z] of terminalLamps){
  turned(k,cocoa,x,0,z,[[.2,0],[.2,.06],[.12,.14],[.055,.24],[.045,2.05],[0,2.05]],12);k.box(cocoa,x,2.08,z,.26,.05,.26)
  lamps.box(x,2.27,z,.2,.32,.2);for(const s of [-1,1])for(const e of [-1,1])k.box(cocoa,x+s*.11,2.27,z+e*.11,.03,.34,.03);k.cone(yolk,x,2.53,z,.23,.18)
 }
 // Small bulbs on a wire along the front, for the evening.
 const front=d+.16,sag=(t:number)=>2.31-.13*Math.abs(Math.sin(t*Math.PI*3))
 k.tube(cocoa,.01,Array.from({length:25},(_,i)=>[(i/12-1)*w,sag(i/24),front]),4)
 for(let i=0;i<=18;i++)if(i%6)lamps.add(new T.SphereGeometry(.05,10,7),(i/9-1)*w,sag(i/18)-.05,front)
 const top=railJoiner(734);roof(top);hoop(top,cocoa,0,4.18,d-.155,.37,.025)
 const lid=top.bake('bus-terminal-roof');lid.material=paint;root.add(k.bake('bus-terminal-body'),lid);lamps.light(root,0xffdf9c,.25,1.6)
 const name=signFace('복슬 버스터미널',3.1,.5);name.position.set(0,3.62,d-.185);root.add(name)
 const lines=stationNames.map((from,i)=>[from,busName(i)] as const),board=routeMap(lines,1.9,1.05)
 board.position.set(terminalBench.x,1.68,-d+thick/2+.05);root.add(board)
 // Whoever sits inside stays in sight from above.
 cover(root)
 return root
}
/** Where the clerk stands behind the counter. */
export const clerkAt=[(b-w)/2,.24,.35] as const
