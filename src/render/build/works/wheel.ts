import * as T from 'three'
import {railJoiner,hoop,panes,turned,star,cut} from '../../island-rail/parts.ts'
import {wheelShape} from '../../../world/build/rides.ts'
import {wheelDeck} from '../../../world/build/works-play.ts'
import {moving} from './moving.ts'
import {strut} from './tower.ts'

const white=0xfff6e6,coral=0xee7763,steel=0x66727c,oak=0xc78d58,gold=0xf0b94a
const paints=[[0x6fbccb,0xef8171],[0xf6c14f,0x5fa58c],[0xf2a0b8,0x9b92d6]] as const
const {r,axle,cars,hang,seat,half}=wheelShape,tau=Math.PI*2
export function wheelModel(){
 const k=railJoiner(1009),root=new T.Group(),leg=half+.36,glow=panes()
 k.box(0xd8cbb4,0,-.17,0,wheelDeck.w,.5,wheelDeck.d);for(let i=0;i<22;i++)k.box(i%2?0xd9a56e:0xe2b27c,-3.12+i*.297,.1,0,.28,.06,wheelDeck.d-.1,undefined,.04)
 for(const z of [-leg,leg]){
  for(const s of [-1,1]){strut(k,white,[s*2.35,.1,z],[s*.12,axle,z],.24);k.box(0xcfc3ae,s*2.35,.2,z,.6,.24,.42)}
  strut(k,coral,[-1.42,2.6,z],[1.42,2.6,z],.14);strut(k,coral,[-.75,4.5,z],[.75,4.5,z],.12)
  const s=Math.sign(z);turned(k,gold,0,axle,z,[[0,-.12],[.42,-.12],[.42,.08],[.3,.16],[0,.16]],20,{rx:s*Math.PI/2})
 }
 k.pole(steel,0,axle,0,.13,leg*2,{rx:Math.PI/2})
 // A rail round the boarding deck, open in the middle of the front.
 for(const [x0,x1,z] of [[-3.2,-1,1.5],[1,3.2,1.5],[-3.2,3.2,-1.5]] as const){for(const x of [x0,(x0+x1)/2,x1])k.pole(white,x,.55,z,.045,.9);k.box(coral,(x0+x1)/2,.98,z,x1-x0+.1,.07,.09);k.box(white,(x0+x1)/2,.58,z,x1-x0,.05,.05)}
 for(const s of [-1,1]){k.box(coral,s*3.2,.98,0,.09,.07,3);k.pole(white,s*3.2,.55,0,.045,.9)}
 root.add(k.bake('isle-work-wheel',true))
 // The turning wheel, built round its own axle.
 const w=railJoiner(1013)
 for(const z of [-half,half]){
  hoop(w,coral,0,0,z,r,.075);hoop(w,white,0,0,z,r*.56,.045)
  for(let i=0;i<cars*2;i++){const a=(i/2)*tau/cars,c=Math.sin(a),n=-Math.cos(a);strut(w,i%2?white:coral,[c*.3,n*.3,z],[c*r,n*r,z],i%2?.06:.1)}
  const q=Math.sign(z);w.within(0,0,z+q*.02,{ry:q>0?0:Math.PI},()=>{turned(w,white,0,0,0,[[0,-.05],[.62,-.05],[.62,.05],[0,.05]],24,{rx:Math.PI/2});cut(w,gold,star(.44),.05,.05)})
  for(let i=0;i<24;i++){const a=(i+.5)/24*tau;glow.box(Math.sin(a)*r,-Math.cos(a)*r,z+q*.09,.13,.13,.06)}
 }
 for(let i=0;i<cars;i++){const a=i*tau/cars;w.pole(steel,r*Math.sin(a),-r*Math.cos(a),0,.05,half*2+.1,{rx:Math.PI/2})}
 const rim=moving('wheel',0,w.bake('isle-wheel-rim',true));glow.light(rim,0xffd98a,.3,1.7);root.add(rim)
 for(let i=0;i<cars;i++)root.add(moving('car',i,car(i%3)))
 return root
}
const built:T.Mesh[]=[]
// One open gondola, hanging from the origin, in one of three paints.
function car(n:number){
 if(built[n])return built[n]!.clone()
 const k=railJoiner(1019),w=.76,d=.66,floor=-hang,[side,top]=paints[n]!
 k.box(white,0,floor-.04,0,w*2,.1,d*2);k.box(oak,0,floor+seat-.05,-.12,w*2-.16,.1,.62);k.box(0xf4e3c6,0,floor+.95,-d+.14,w*2-.2,.55,.09)
 for(const s of [-1,1]){k.box(side,s*w,floor+.38,0,.08,.74,d*2);k.box(gold,s*w,floor+.78,0,.12,.07,d*2+.06);for(const z of [-d,d])k.pole(white,s*w,floor+1.25,z,.035,2.32)}
 for(const s of [-1,1]){k.box(side,0,floor+.36,s*d,w*2,.7,.08);k.box(gold,0,floor+.74,s*d,w*2+.1,.07,.12)}
 k.within(0,floor+.36,d+.045,{},()=>cut(k,gold,star(.2),0,.03))
 turned(k,top,0,-.16,0,[[1.1,-.06],[1.12,0],[.7,.2],[.1,.3],[0,.3]],4,{ry:Math.PI/4});k.pole(steel,0,.02,0,.05,.22)
 for(let i=-2;i<=2;i++)for(const z of [-1,1])k.box(i%2?white:top,i*.3,-.27,z*.78,.29,.17,.03)
 return built[n]=k.bake('isle-wheel-car',true)
}
