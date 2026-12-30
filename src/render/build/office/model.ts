import * as T from 'three'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {railJoiner,hoop,panes,turned} from '../../island-rail/parts.ts'
import {windowFrame} from '../../town-fronts/parts.ts'
import {wallSign} from '../../shops/shop-room.ts'

const wall=0xf7d58a,trim=0xfff6e2,teal=[0x2f7f79,0x2a736e,0x3a8d86],yellow=0xf6bf3f,ink=0x3c3a42,oak=0xb98352,pale=0xe2b27c,stone=0xe0d5c1,steel=0x8f9aa3,orange=0xee7a45
// Slanted warning stripes along a flat board.
function stripes(k:Joiner,x:number,y:number,z:number,w:number,h:number,d=.05){
 k.box(yellow,x,y,z,w,h,d);const n=Math.round(w/.34)
 for(let i=0;i<n;i++)k.box(ink,x-w/2+(i+.5)*w/n,y,z+d/2,h*.62,h*1.02,.012,{rz:0},.01)
}
export function helmet(k:Joiner,x:number,y:number,z:number,s:number,c=yellow){
 k.within(x,y,z,{},()=>{
  const g=new T.SphereGeometry(1,26,12,0,Math.PI*2,0,Math.PI/2);g.scale(s,s*.86,s*1.12);k.put(g,c,0,0,0,undefined,0);g.dispose()
  const b=new T.CylinderGeometry(1,1,1,30);b.scale(s*1.12,s*.09,s*1.26);k.put(b,c,0,0,s*.05,undefined,0);b.dispose()
  k.tube(0xffd668,s*.075,Array.from({length:9},(_,i):[number,number,number]=>{const a=Math.PI*(i/8);return [0,s*.9*Math.sin(a),-s*1.14*Math.cos(a)]}),7)
  for(const e of [-1,1])k.tube(0xffd668,s*.05,Array.from({length:7},(_,i):[number,number,number]=>{const a=Math.PI*(.14+.72*i/6);return [e*s*.5,s*.77*Math.sin(a),-s*.97*Math.cos(a)]}),6)
 })
}
// The shop: a gabled timber hall, an open workshop bay and an order window.
export function officeModel(){
 const k=railJoiner(953),glow=panes(),root=new T.Group(),w=4.2,d=2.85,front=d+.02
 k.stones(0xcbbfa9,0,-.2,0,w*2+.3,.5,d*2+.3,2,.6,0x8d8272)
 k.clapboard(wall,.3,3.1,w,d,11,0xc99c55)
 for(const x of [-w,w])for(const z of [-d,d])k.box(trim,x,1.86,z,.22,3.2,.22)
 k.box(trim,0,3.42,0,w*2+.16,.16,d*2+.16)
 const line=slope(3.5,2.1,7,.22);k.gable({line,y:3.42,half:4.75,fill:wall,wall:4.18,trim,colors:teal,tile:'round',step:.42,turn:true})
 // Workshop bay: a dark recess behind its frame, a rolled shutter, timber within.
 const bx=-2.25
 k.box(0x4b3a33,bx,1.52,d-.02,2.95,2.46,.1);k.box(trim,bx,2.86,front+.03,3.3,.2,.22);for(const s of [-1,1])k.box(trim,bx+s*1.57,1.52,front+.03,.17,2.6,.22)
 for(let i=0;i<4;i++)k.pole(steel,bx,2.66-i*.012,front+.02,.13-.02*i,2.92,{rz:Math.PI/2});k.box(steel,bx,2.45,front,2.94,.16,.05)
 for(let i=0;i<7;i++)k.box([pale,oak,0xd4a067][i%3]!,bx-1.24+i*.155,1.28+.06*(i%3),front+.02,.13,1.9+.12*(i%3),.09,{rx:-.035})
 k.box(oak,bx+.72,1.12,front+.04,1.32,.08,.2);k.box(oak,bx+.72,1.82,front+.04,1.32,.08,.2);for(const x of [.1,1.34])k.box(oak,bx+x,1.25,front+.04,.07,1.9,.16)
 for(let i=0;i<4;i++)turned(k,[0xe8614d,0x5fa6b8,0xf6bf3f,0x86b463][i]!,bx+.27+i*.3,1.16,front+.06,[[0,0],[.1,0],[.1,.2],[.085,.22],[0,.22]],10)
 k.within(bx+.45,1.98,front+.06,{},()=>{k.box(orange,0,.06,0,.3,.17,.12);k.box(ink,-.02,-.05,0,.09,.16,.1);k.pole(steel,.22,.06,0,.02,.18,{rz:Math.PI/2})})
 for(const x of [.82,1.02,1.2])k.pole(steel,bx+x,2.02,front+.05,.02,.32)
 for(let i=0;i<3;i++)hoop(k,[0xe2b27c,0xd6d9d6,0xe2b27c][i]!,bx+.35+i*.38,.62,front+.1,.13,.045)
 stripes(k,bx,.36,front+.08,3.1,.14)
 // Order window: striped awning over a deep counter with the plans laid out.
 const cx=1.35
 windowFrame(k,trim,cx,1.86,front,2.3,1.35,1);glow.box(cx,1.86,front-.01,2.26,1.31,.05)
 k.box(oak,cx,1.06,front+.3,2.85,.12,.72);k.box(trim,cx,.68,front+.12,2.6,.7,.24);for(let i=0;i<7;i++)k.box(i%2?0xf2e3c2:0xfff2d6,cx-1.08+i*.36,.68,front+.25,.34,.62,.03)
 for(const s of [-1,1])k.box(oak,cx+s*1.2,.7,front+.42,.1,.66,.36)
 k.box(yellow,cx,2.86,front+.42,2.95,.07,.95,{rx:.34});k.valance([yellow,trim],cx,2.71,front+.88,2.95,10,.24);for(const s of [-1,1])k.box(trim,cx+s*1.38,2.72,front+.4,.06,.06,.9,{rx:.34})
 k.box(0x3f7fae,cx-.55,1.135,front+.33,1.05,.02,.52,{ry:.08});for(const [x,z,a,b] of [[-.55,.33,.7,.02],[-.55,.2,.42,.02],[-.8,.33,.02,.3],[-.35,.36,.02,.22]] as const)k.box(0xe9f6ff,cx+x,1.15,front+z,a,.008,b,{ry:.08})
 k.pole(0xe9f6ff,cx+.32,1.18,front+.3,.045,.62,{rz:Math.PI/2,ry:.4});k.pole(0x3f7fae,cx+.36,1.18,front+.42,.045,.6,{rz:Math.PI/2,ry:.25})
 helmet(k,cx+1.05,1.13,front+.32,.17,0xfffaf0)
 k.pole(0xe8b14a,cx-1.28,1.17,front+.42,.07,.05);k.ball(0xe8b14a,cx-1.28,1.2,front+.42,.075,.06,.075)
 // Door at the end, and a lamp over it.
 k.box(trim,3.32,1.42,front,1.12,2.3,.12);k.box(teal[0]!,3.32,1.38,front+.06,.9,2.12,.08);k.box(0x3a8d86,3.32,.86,front+.1,.62,.72,.03);glow.box(3.32,1.92,front+.09,.56,.56,.04);k.ball(0xe8b14a,2.98,1.28,front+.14,.05)
 k.box(stone,3.32,.12,front+.5,1.3,.24,.8);k.cone(ink,3.32,2.82,front+.22,.16,.14);glow.box(3.32,2.72,front+.22,.12,.09,.12)
 // Side and back windows.
 for(const s of [-1,1])k.within(s*(w+.01),0,0,{ry:s*Math.PI/2},()=>{for(const x of [-1.2,1.2]){k.box(0x9cc7c4,x,1.95,.04,.9,1.05,.05);windowFrame(k,trim,x,1.95,.07,.9,1.05)}})
 k.within(0,0,-d-.01,{ry:Math.PI},()=>{for(const x of [-2.5,0,2.5]){k.box(0x9cc7c4,x,1.95,.04,1,1.05,.05);windowFrame(k,trim,x,1.95,.07,1,1.05)}})
 // Sign on two posts out of the roof, under the big safety helmet.
 const sy=4.95,sz=1.95
 for(const s of [-1,1]){k.box(oak,s*1.55,4.55,sz-.1,.16,1.5,.16);k.box(oak,s*1.55,4.8,sz-.75,.1,.1,1.35)}
 k.box(oak,0,sy,sz,4.1,1.02,.12);for(const y of [-1,1])stripes(k,0,sy+y*.47,sz+.07,4.1,.13,.05)
 for(const s of [-1,1])k.box(oak,s*.5,5.62,sz-.08,.12,.42,.12)
 helmet(k,0,5.72,sz-.08,.68)
 // Chimney stove pipe, flower box, cones and a barrow out front.
 k.pole(steel,-2.7,5.35,-1.2,.17,1.5);k.cone(ink,-2.7,6.22,-1.2,.32,.24)
 for(const [x,z] of [[-4.05,3.75],[-.55,3.7]] as const){k.box(ink,x,.04,z,.42,.07,.42);turned(k,orange,x,.06,z,[[.17,0],[.115,.24],[.1,.27],[.06,.5],[0,.51]],12);turned(k,trim,x,.06,z,[[.13,.2],[.092,.36]],12)}
 k.pot(0xe7a67e,0x5b9a55,0xffd36a,2.45,3.28,1.25)
 const hall=k.bake('build-office',true);root.add(hall);glow.light(root,0xffe0a4,.05,1)
 wallSign(root,'꾸익 건설',3.7,.78,0,sy,sz+.075,['#fff6dc','#f0b63c','#5a4030'])
 return root
}
// The yard: mast crane on a paved pad, timber, a mixer and striped barriers.
export function yardModel(){
 const k=railJoiner(967),root=new T.Group()
 k.box(0xcbbfa9,0,-.12,0,4.6,.36,4.6);k.paving(0xdccfb8,.075,0,4.5,4.5,6,.8)
 const mast=(y0:number,y1:number,r:number)=>{for(const x of [-r,r])for(const z of [-r,r])k.box(yellow,x,(y0+y1)/2,z,.1,y1-y0,.1)
  const n=Math.round((y1-y0)/.62),h=(y1-y0)/n;for(let i=0;i<n;i++)for(let a=0;a<4;a++)k.within(0,y0+(i+.5)*h,0,{ry:a*Math.PI/2},()=>{k.box(0xf9d271,0,0,r,Math.hypot(r*2,h),.05,.05,{rz:(i%2?1:-1)*Math.atan2(h,r*2)});k.box(yellow,0,h/2,r,r*2,.06,.06)})}
 k.within(-.9,0,-.9,{},()=>{k.box(0xa79d8c,0,.35,0,1.5,.55,1.5);mast(.6,7.6,.33)})
 // Timber and girders on bearers.
 for(const z of [.9,1.75])k.box(0x8a5c3c,.55,.17,z,.18,.16,.9);k.within(.55,0,1.3,{ry:Math.PI/2},()=>{for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)k.box([pale,oak,0xd4a067][(i+j)%3]!,0,.34+j*.21,(i-(3-j)/2)*.27,2.1,.19,.24)})
 for(let i=0;i<2;i++)k.within(-1.35,.17+.26*i,1.5,{ry:.06*i},()=>{k.box(0xe8614d,0,.02,0,1.7,.05,.26);k.box(0xe8614d,0,.12,0,1.7,.17,.05);k.box(0xe8614d,0,.22,0,1.7,.05,.26)})
 // Concrete mixer, its drum tipped towards the path.
 k.within(1.45,.1,-.7,{ry:.5},()=>{
  for(const s of [-1,1]){k.box(0x3f7fae,s*.42,.45,0,.09,.95,.09);k.box(0x3f7fae,s*.42,.06,0,.12,.1,1.05);hoop(k,ink,s*.52,.24,-.4,.18,.06,{ry:Math.PI/2})}
  k.pole(steel,0,.88,0,.04,.95,{rz:Math.PI/2});k.within(0,.9,0,{rx:.75},()=>{turned(k,orange,0,0,0,[[0,-.5],[.3,-.48],[.43,-.12],[.43,.1],[.27,.5],[.3,.54],[.24,.54],[.2,.4],[0,.36]],18);hoop(k,ink,0,0,0,.44,.03,{rx:Math.PI/2})})
 })
 // Barriers round the pad; the pad itself is closed to walkers.
 for(const [x,z,ry] of [[-1.15,2.2,0],[1.15,2.2,0],[2.2,1,Math.PI/2],[2.2,-1.2,Math.PI/2],[-2.2,1,Math.PI/2],[-2.2,-1.2,Math.PI/2],[0,-2.2,0]] as const)k.within(x,.09,z,{ry},()=>{for(const s of [-1,1]){k.box(trim,s*.85,.4,0,.08,.8,.08);k.box(trim,s*.85,.04,0,.1,.08,.42)};for(const y of [.4,.68])stripes(k,0,y,.05,1.9,.16,.04)})
 root.add(k.bake('build-yard',true))
 return root
}
// The turning part of the crane. The load hangs from the trolley on two ropes.
export function jibModel(){
 const k=railJoiner(971),root=new T.Group()
 k.box(ink,0,.06,0,.85,.14,.85);k.box(yellow,0,.55,0,.62,.85,.62)
 k.box(0xa9d3dc,.62,.5,0,.62,.62,.6);k.box(yellow,.62,.14,0,.7,.12,.68);k.box(yellow,.62,.86,0,.74,.1,.72);for(const z of [-.31,.31])k.box(yellow,.95,.5,z,.06,.66,.06)
 k.box(yellow,0,1.6,0,.16,1.3,.16)
 const from=.35,to=4.3,n=9
 for(const z of [-.17,.17])k.box(yellow,(from+to)/2,1.02,z,to-from,.08,.08);k.box(yellow,(from+to-.4)/2,1.36,0,to-from-.4,.08,.08)
 for(let i=0;i<n;i++)for(const z of [-1,1])k.box(0xf9d271,from+(i+.5)*(to-from-.4)/n,1.19,z*.085,.05,.46,.05,{rz:(i%2?1:-1)*.75,rx:z*.42})
 k.box(yellow,-1.1,1.04,0,1.9,.12,.36);k.box(0xa79d8c,-1.85,.82,0,.55,.62,.6);k.box(0x8f8675,-1.25,.88,0,.42,.44,.56)
 k.tube(ink,.018,[[0,2.22,0],[1.6,1.82,0],[3.2,1.4,0]],4);k.tube(ink,.018,[[0,2.22,0],[-.9,1.65,0],[-1.8,1.12,0]],4)
 k.box(ink,3.1,.93,0,.36,.12,.44)
 root.add(k.bake('build-jib',true));return root
}
export function loadModel(){
 const k=railJoiner(977),root=new T.Group()
 for(const s of [-1,1])k.tube(ink,.016,[[s*.05,0,0],[s*.05,-.4,0],[s*.05,-.8,0]],4)
 k.box(yellow,0,-.88,0,.2,.2,.14);hoop(k,steel,0,-1.05,0,.07,.022,undefined,Math.PI*1.6)
 for(const x of [-.5,.5])k.tube(ink,.014,[[0,-1.1,0],[x*.6,-1.3,0],[x,-1.52,0]],4)
 for(let i=0;i<3;i++)k.box([pale,oak,0xd4a067][i]!,0,-1.6+(i===1?.16:0),i===1?0:(i-1)*.22,1.7,.15,.2);for(const x of [-.5,.5])k.box(ink,x,-1.55,0,.04,.34,.48)
 root.add(k.bake('build-load',true));return root
}
