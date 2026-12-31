import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {disc,hoop,panes,railJoiner} from '../island-rail/parts.ts'
import {archTrim,blue,brass,dome,stone,timber,turned} from '../harbor-town/masonry.ts'
import {columns,hall,waitingBench} from '../../world/island-bus/lines/depot.ts'
import {cover} from '../people/walker-window.ts'
import {routeMap} from './route-map.ts'
import {signFace} from './sign.ts'

// The bus terminal of 리스항구: white walls, blue domes and an open arcade like
// every house on this quay. A counter on the left, a room to wait in beside it.
const {wide:w,deep:d,booth:b}=hall,wall=2.7,thick=.2,leaf=0x5c9a4c,flower=[0xe9688a,0xf6a6b8,0xf3c04f],cream=0xfff6df
/** An open arch between two columns, with the wall above it. */
function arcade(k:Joiner,from:number,to:number,z:number){
 const l=to-from,open=l-.3,r=open/2,spring=wall-.32-r*.62,g=new T.Shape()
 g.moveTo(-l/2,spring);g.lineTo(-r,spring);g.absellipse(0,spring,r,r*.62,Math.PI,0,true);g.lineTo(l/2,spring);g.lineTo(l/2,wall);g.lineTo(-l/2,wall);g.closePath()
 const top=new T.ExtrudeGeometry(g,{depth:.26,bevelEnabled:false,curveSegments:14});k.put(top,stone.white,(from+to)/2,0,z-.13);top.dispose()
 const n=Math.max(9,Math.round(r*8))|1
 for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI,x=-Math.cos(a)*(r+.03),y=Math.sin(a)*(r*.62+.03);k.box(i===(n-1)/2?brass:blue.roof,(from+to)/2+x,spring+y,z+.14,.13,Math.PI*r*.82/n+.02,.07,{rz:Math.atan2(y,x*.62)+(0)},0)}
}
function shape(k:Joiner){
 // Stone base with one step along the open front, tiles inside.
 k.box(stone.shade,0,-.2,0,w*2+.3,.4,d*2+.3,undefined,.03);k.box(stone.white,(b+w)/2,-.215,d+.42,w-b+.3,.15,.6,undefined,.02)
 for(let i=0;i<14;i++)for(let j=0;j<6;j++)k.box((i+j)%2?stone.warm:0xd9e6ee,(i-6.5)*.73,.01,(j-2.5)*.7,.71,.05,.68,undefined,.03)
 const side=(x:number,z:number,long:number,ry:number)=>k.within(x,0,z,{ry},()=>{
  k.box(stone.white,0,wall/2,0,long,wall,thick,undefined,.01)
  for(const e of [-1,1]){k.box(blue.roof,0,.92,e*(thick/2+.02),long,.09,.05,undefined,0);k.box(0xdfeaf0,0,.46,e*(thick/2+.012),long,.86,.03,undefined,.02)}
 })
 side(0,-d,w*2,0);side(-w,0,d*2,Math.PI/2);side(b,-.2,d*2-.4,Math.PI/2);side(w-.06,-d+.35,.7,Math.PI/2)
 for(const [x,z] of columns){k.box(stone.warm,x,.14,z,.44,.28,.44,undefined,.02);turned(k,stone.white,x,.26,z,[[.2,0],[.2,.06],[.15,.12],[.135,1.35],[.2,1.45],[.2,1.52],[0,1.52]],16)}
 const at=columns.map(p=>p[0]);for(let i=0;i<3;i++)arcade(k,at[i]!,at[i+1]!,d)
 k.within(w-.12,0,0,{ry:Math.PI/2},()=>{arcade(k,-d,.05,0);arcade(k,.05,d-.7,0)})
}
function booth(k:Joiner,lamps:ReturnType<typeof panes>){
 // The counter looks out through a wide arch under a striped shade.
 const x=(b-w)/2,long=b+w-.1,z=d-.35
 k.within(x,0,z,{},()=>{
  k.box(stone.white,0,.5,0,long,1,thick,undefined,.01);k.box(0xdfeaf0,0,.48,thick/2+.012,long-.1,.8,.03,undefined,.02)
  for(const s of [-1,1])k.box(stone.white,s*(long/2-.3),1.6,0,.6,1.3,thick,undefined,.01);k.box(stone.white,0,2.42,0,long,.56,thick,undefined,.01)
  k.within(0,1,0,{},()=>archTrim(k,blue.roof,long-1.2,1.16,.06,.1,.16))
  k.box(timber,0,1.03,.14,long-.7,.08,.52)
  const n=9;for(let i=0;i<n;i++)k.box(i%2?stone.white:blue.light,((i+.5)/n-.5)*(long-.3),2.36,.44,(long-.3)/n,.045,.74,{rx:.36},0)
  k.valance([blue.light,stone.white],0,2.22,.79,long-.3,n,.15)
  for(const s of [-1,1])k.tube(brass,.02,[[s*(long/2-.25),2,.1],[s*(long/2-.25),2.12,.5],[s*(long/2-.25),2.2,.74]],5)
 })
 lamps.add(new T.SphereGeometry(.11,12,8),x,2.2,.3);k.cone(blue.deep,x,2.32,.3,.18,.14)
 k.box(timber,x,.2,d+.05,long-.5,.32,.3)
 for(let i=0;i<12;i++){const u=x+((i+.5)/12-.5)*(long-.6);k.ball(leaf,u,.42,d+.05,.13,.12,.13);k.ball(flower[i%3]!,u,.53,d+.09,.065)}
}
function roof(k:Joiner){
 k.box(stone.white,0,wall+.09,0,w*2+.46,.2,d*2+.46,undefined,.01);k.box(blue.roof,0,wall-.03,d+.17,w*2+.3,.12,.08,undefined,0);k.box(blue.roof,w+.17,wall-.03,0,.08,.12,d*2+.3,undefined,0)
 k.box(stone.warm,.9,wall+.33,-.1,5,.34,3.5,undefined,.01)
 dome(k,.9,wall+.46,-.1,1.72,.3,.34,.92);dome(k,-3.35,wall+.16,-.1,1.15,.26,.3,.92);dome(k,4.1,wall+.16,-.1,.8,.22,.26,.92)
 // The board over the arcade, with the clock of the quay.
 k.box(blue.deep,.9,wall+.52,d+.02,4.7,.78,.12);for(const s of [-1,1])k.box(brass,.9+s*2.4,wall+.52,d+.02,.12,.88,.17)
 const y=wall+1.12,z=d+.02
 disc(k,blue.deep,.9,y,z,.38,.16);disc(k,cream,.9,y,z+.03,.33,.16)
 for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(blue.deep,.9+Math.sin(a)*.26,y+Math.cos(a)*.26,z+.115,i%3?.018:.03,i%3?.04:.06,.012,{rz:-a},0)}
 k.box(blue.deep,.845,y+.045,z+.12,.035,.15,.014,{rz:.87},0);k.box(blue.deep,.97,y+.07,z+.122,.026,.2,.014,{rz:-.78},0);disc(k,brass,.9,y,z+.12,.035,.03)
}
function nook(k:Joiner){
 const {x,z,half}=waitingBench
 k.box(blue.deep,x,1.82,-d+thick/2+.02,3.66,1.42,.05,undefined,0)
 for(const y of [-.16,0,.16])k.box(timber,x,.5,z+y,half*2,.06,.14,undefined,.06)
 for(const y of [.76,.94])k.box(timber,x,y,z-.3,half*2,.13,.05,{rx:-.1},.06)
 for(let i=0;i<5;i++){const u=x+(i/4*2-1)*(half-.15);k.box(blue.deep,u,.26,z,.08,.42,.44);k.box(blue.deep,u,.7,z-.33,.07,.62,.06,{rx:-.1})}
 // Somebody's luggage waits by the wall.
 k.box(0xa5673f,w-.72,.27,-d+.55,.62,.46,.26);for(const s of [-1,1])k.box(brass,w-.72+s*.18,.27,-d+.55,.06,.475,.275,undefined,0);k.box(0x4f9c93,w-.72,.61,-d+.54,.42,.2,.22)
}
export function busTerminal(){
 const root=new T.Group(),k=railJoiner(733),top=railJoiner(734),lamps=panes();root.name='bus-terminal'
 shape(k);nook(k);booth(k,lamps);roof(top);hoop(top,blue.deep,.9,wall+1.12,d+.13,.35,.025)
 for(const x of [-.85,4.05]){const z=.4;k.pole(brass,x,2.5,z,.014,.4);k.cone(blue.deep,x,2.32,z,.2,.16);lamps.add(new T.SphereGeometry(.12,12,8),x,2.21,z)}
 for(const [x,z] of [[b+.15,d+.75],[w+.02,d+.75]] as const)k.pot(0x4b8fc7,leaf,flower[x>0?0:2]!,x,z,1.2)
 root.add(k.bake('bus-terminal-body'),top.bake('bus-terminal-roof'));lamps.light(root,0xffdf9c,.25,1.6)
 const name=signFace('복슬 버스터미널',4.5,.66,'#fff6df','#23508a');name.position.set(.9,wall+.52,d+.085);root.add(name)
 const board=routeMap(3.54,1.3);board.position.set(waitingBench.x,1.82,-d+thick/2+.05);root.add(board)
 // Whoever sits inside stays in sight from above.
 cover(root)
 return root
}
/** Where the clerk stands behind the counter. */
export const clerkAt=[(b-w)/2,.24,.6] as const
