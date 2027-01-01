import * as T from 'three'
import {railJoiner,hoop,turned,star,cut,panes} from '../../island-rail/parts.ts'
import {balloonShape} from '../../../world/build/rides-more.ts'
import {moving} from './moving.ts'

const white=0xfff6e6,oak=0xb98352,wicker=0xd8a768,dark=0x8a5c3c,gold=0xf0b94a,tau=Math.PI*2
const rainbow=[0xee7763,0xf6b04f,0xf8d871,0x86c48f,0x6fbccb,0x9b92d6]
// The envelope from its mouth to its crown.
const skin=[[.5,3.05],[.66,3.3],[1.12,3.95],[1.66,4.75],[2,5.55],[2.1,6.2],[1.98,6.85],[1.6,7.45],[1,7.9],[.42,8.1],[.04,8.15]] as const
export function balloonModel(){
 const k=railJoiner(1201),root=new T.Group(),{pad,half}=balloonShape
 turned(k,0xd8cbb4,0,0,0,[[1.78,-.5],[1.78,.16],[1.68,.24],[0,.24]],32);turned(k,0xe2b27c,0,0,0,[[1.56,.23],[1.56,pad-.02],[0,pad-.02]],32)
 for(let i=0;i<9;i++){const x=-1.36+i*.34,l=Math.sqrt(1.5**2-x*x)*2;k.box(i%2?0xd9a56e:0xe2b27c,x,pad-.03,0,.31,.05,l,undefined,.05)}
 // Three bags of sand, a winch for the line and a mooring ring.
 for(const [x,z] of [[-1.3,-.86],[-1.02,-1.12],[1.28,-.9]] as const){k.ball(0xd9c08e,x,pad+.17,z,.21,.2,.19);k.ball(0xc4a870,x,pad+.37,z,.07,.07,.07);hoop(k,dark,x,pad+.34,z,.07,.02,{rx:Math.PI/2})}
 for(const s of [-1,1])k.box(0x66727c,s*.17,pad+.1,-1.28,.06,.3,.3);k.pole(oak,0,pad+.14,-1.28,.12,.3,{rz:Math.PI/2});k.pole(gold,.27,pad+.14,-1.28,.03,.16,{rz:Math.PI/2})
 root.add(k.bake('isle-work-balloon',true))
 const t=railJoiner(1203);t.pole(0xc7a56a,0,.5,0,.028,1);for(const s of [-1,1])t.pole(0xc7a56a,s*.02,.5,.012,.016,1)
 root.add(moving('tether',0,t.bake('isle-balloon-tether',true)))
 const b=railJoiner(1207),glow=panes(),w=half+.56,d=.66
 // A wicker basket: staves woven over a dark core, open enough to see them stand.
 b.box(dark,0,.06,0,w*2,.12,d*2)
 for(const [l,dep,ry] of [[w,d,0],[w,d,Math.PI],[d,w,Math.PI/2],[d,w,-Math.PI/2]] as const)b.within(0,0,0,{ry},()=>{
  b.box(0xa97a48,0,.42,dep-.02,l*2-.04,.62,.05);const n=Math.round(l*2/.16)
  for(let j=0;j<4;j++)for(let i=0;i<n;i++)b.box((i+j)%2?wicker:0xc99557,(i+.5)/n*l*2-l,.18+j*.155,dep+((i+j)%2?.025:.01),l*2/n-.012,.145,.05,undefined,.07)
  b.box(0xb0543f,0,.78,dep,l*2+.14,.12,.16)
 })
 for(const s of [-1,1])for(const z of [-1,1]){b.pole(dark,s*w,.5,z*d,.05,1);b.tube(0xc7a56a,.02,[[s*w,.8,z*d],[s*.66,2,z*.44],[s*.36,3.1,z*.36]],5)}
 // The burner above their heads, and its flame inside the mouth.
 b.pole(0x66727c,0,2.42,0,.13,.2);b.pole(gold,0,2.55,0,.17,.05);for(const s of [-1,1]){b.tube(0x66727c,.025,[[s*.62,2.05,0],[s*.3,2.3,0],[0,2.36,0]],5)}
 glow.add(new T.ConeGeometry(.12,.42,8),0,2.8,0)
 const n=rainbow.length*2
 for(let i=0;i<n;i++){const g=new T.LatheGeometry(skin.map(([r,y])=>new T.Vector2(r,y)),3,i/n*tau,tau/n);b.put(g,rainbow[i%rainbow.length]!,0,0,0,undefined,0,(p,q)=>.95+.07*q.y);g.dispose()}
 // The dark inside shows from below.
 {const g=new T.LatheGeometry([...skin].reverse().map(([r,y])=>new T.Vector2(r*.985,y-.01)),20);b.put(g,0xb56a4f,0,0,0,undefined,0);g.dispose()}
 hoop(b,white,0,3.07,0,.5,.045,{rx:Math.PI/2});hoop(b,white,0,6.2,0,2.1,.05,{rx:Math.PI/2});b.ball(gold,0,8.2,0,.13)
 for(let i=0;i<6;i++){const a=(i+.5)/6*tau;b.within(2.02*Math.sin(a),5.62,2.02*Math.cos(a),{ry:a,rx:0},()=>cut(b,white,star(.3,.5),-.01,.05))}
 // Bunting round the widest line, each flag hanging against the cloth.
 for(let i=0;i<24;i++){const a=i/24*tau;b.cone(i%2?white:gold,2.1*Math.sin(a),6.05,2.1*Math.cos(a),.11,.22,{rx:Math.PI})}
 const basket=moving('basket',0,b.bake('isle-balloon-basket',true));glow.light(basket,0xffc566,.5,2);basket.traverse(o=>{o.name='moving'});root.add(basket)
 return root
}
