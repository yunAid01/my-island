import * as T from 'three'
import {bathHouse,fences,gate,restBench,rockBath,stoneLamps,tub} from '../../world/bathhouse/site.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {hoop,panes,type Panes} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {slope} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {boulder,cane,cedar,cedarLight,cypress,noren,paperLantern,railJoiner,river,slate,turned} from './kit.ts'
import {capybara} from './capybara.ts'
import {steamOver,type Pool} from './steam.ts'

const oval=(k:Joiner,c:number,x:number,z:number,w:number,d:number,rows:readonly (readonly [number,number])[])=>{
 const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(1+r/Math.min(w,d),y)),40);g.scale(w,1,d);k.put(g,c,x,0,z,undefined,.03);g.dispose()
}
let warm:T.MeshStandardMaterial|undefined
const water=()=>warm??=new T.MeshStandardMaterial({name:'bath-water',color:0x86d6cd,roughness:.72,transparent:true,opacity:.74,depthWrite:false})
function pool(root:T.Group,x:number,y:number,z:number,w:number,d:number){
 const m=new T.Mesh(new T.CircleGeometry(1,40).rotateX(-Math.PI/2).scale(w,1,d),water());m.position.set(x,y,z);m.name='bath-water';m.renderOrder=2;root.add(m)
}
function rocks(k:Joiner){
 const {x,z,w,d,rim}=rockBath
 // Bed of dressed stone, a ledge to sit on, and boulders set shoulder to shoulder over the edge.
 oval(k,0x8f8b83,x,z,w,d,[[-.05,-.1],[0,.1],[-.12,rim-.16],[-.55,rim-.16],[-.6,.14],[-1.5,.14],[-1.55,.03],[-Math.min(w,d),.03]])
 const n=26
 for(let i=0;i<n;i++){
  const a=(i+.25*k.roll())/n*Math.PI*2,big=i%4===0,s=(big?.5:.4)*(.9+.25*k.roll()),front=Math.cos(a)>.2
  boulder(k,x+(w-.28)*Math.sin(a),front?.2:.26,z+(d-.28)*Math.cos(a),s,front?.33:.42+.12*k.roll(),s*.8,!front&&i%3===0)
 }
 for(let i=0;i<22;i++){const a=(i+.5)/22*Math.PI*2;boulder(k,x+(w-.05)*Math.sin(a),.08,z+(d-.05)*Math.cos(a),.24+.1*k.roll(),.17)}
 // The spring comes down from the hill side between three tall stones.
 for(const [u,v,s,h] of [[-.55,-.05,.62,.95],[.5,-.1,.7,1.2],[0,-.32,.6,1.42]] as const)boulder(k,x+.4+u,h*.45,z-d+.05+v,s,h*.62,s*.8,true)
 k.pole(cane[0],x+.4,1.2,z-d+.5,.075,1,{rx:Math.PI/2+.25});k.pole(0x8f9950,x+.4,1.08,z-d+.97,.082,.06,{rx:Math.PI/2+.25})
 k.tube(0xdaf5f2,.045,[[x+.4,1.06,z-d+1],[x+.4,.9,z-d+1.14],[x+.4,.6,z-d+1.2],[x+.4,rockBath.water,z-d+1.21]],7)
 // Two flat stones to step over the rim.
 for(const s of [-1,1])k.box(river[2],x+s*w*.62,.12,z+d*.98,.9,.24,.6,{ry:s*.35},.04)
}
function cypressTub(k:Joiner){
 const {x,z,r,rim}=tub
 turned(k,cypress,x,0,z,[[r-.04,0],[r,.05],[r,rim],[r-.13,rim],[r-.13,.16],[0,.16]],36)
 for(let i=0;i<30;i++){const a=i/30*Math.PI*2;k.box(0xb98b56,x+(r+.004)*Math.sin(a),rim/2,z+(r+.004)*Math.cos(a),.018,rim-.06,.018,{ry:a})}
 for(const y of [.18,rim-.16])hoop(k,cane[1],x,y,z,r+.012,.03,{rx:Math.PI/2})
 for(let i=0;i<11;i++){const a=i*2.4,q=.14+.1*(i%8);k.ball(i%3?0xf7c531:0xf3b21f,x+q*Math.sin(a),tub.water+.02,z+q*Math.cos(a),.085,.075,.085);if(i%3===0)k.ball(0x5f9a4b,x+q*Math.sin(a),tub.water+.1,z+q*Math.cos(a),.035,.014,.02)}
 k.box(cedarLight,x-.75,.15,z+r+.2,.9,.3,.42)
}
// Upright canes tied to two rails with dark cord; tall on the sides, waist high along the front.
function bamboo(k:Joiner){
 for(const line of fences)line.slice(1).forEach(([u,v],i)=>{
  const [a,b]=line[i]!,run=Math.hypot(u-a,v-b),side=Math.abs(v-b)>1,tall=side?1.75:1.12,n=Math.round(run/(side?.135:.2))
  k.within(a,0,b,{ry:-Math.atan2(v-b,u-a)},()=>{
   for(let j=0;j<n;j++)k.pole(cane[j%3]!,(j+.5)*run/n,tall/2+.02*(j%2),0,.052,tall+.05*(j%3),undefined,.08)
   for(const y of side?[.4,1,1.55]:[.36,.9]){k.pole(cane[1],run/2,y,.065,.04,run,{rz:Math.PI/2});for(let j=1;j<run/.8;j++)k.box(0x3a2f2c,j*.8,y,.075,.045,.12,.1,{rz:.5})}
   for(const e of [0,run]){k.pole(cedar,e,tall/2+.06,0,.085,tall+.14);k.ball(cedar,e,tall+.14,0,.09,.04,.09)}
  })
 })
}
function gateway(k:Joiner,glow:Panes){
 k.within(gate.x,0,gate.z,{},()=>{
  for(const s of [-1,1]){k.box(river[0],s*gate.half,.1,0,.42,.2,.42);k.box(cedar,s*gate.half,1.3,0,.19,2.45,.19);k.box(cedar,s*gate.half,2.45,0,.14,.12,1.05);k.box(cedar,s*(gate.half-.24),2.3,0,.5,.09,.1,{rz:s*.75})}
  k.box(cedar,0,2.42,0,gate.half*2+.8,.17,.17)
  k.gable({line:slope(.92,.55,3,.35),y:2.56,half:gate.half+.62,fill:cedarLight,wall:gate.half+.3,trim:cedar,colors:slate,tile:'round',step:.27,turn:true})
  k.pole(slate[1],0,3.17,0,.085,gate.half*2+1.3,{rz:Math.PI/2})
 })
 paperLantern(k,glow,gate.x-gate.half-.42,1.78,gate.z+.12,.85)
}
function lamp(k:Joiner,glow:Panes,x:number,z:number){
 const c=0xb2ada2
 turned(k,c,x,0,z,[[0,0],[.33,0],[.33,.1],[.24,.18],[.13,.24],[.115,.8],[.2,.88],[.3,.95],[.3,1.02],[0,1.02]],6)
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;k.box(c,x+.2*Math.sin(a),1.17,z+.2*Math.cos(a),.08,.32,.08,{ry:a})}
 glow.box(x,1.17,z,.24,.28,.24)
 turned(k,c,x,1.32,z,[[0,0],[.42,.0],[.45,.06],[.24,.2],[.1,.26],[.1,.32],[.13,.38],[.05,.5],[0,.52]],6);k.ball(0x86ad5c,x+.12,1.5,z-.05,.14,.05,.12)
}
function bench(k:Joiner,glow:Panes){
 const {x,z,half,deep,top}=restBench
 k.within(x,0,z,{},()=>{
  k.box(cedarLight,0,top-.06,0,half*2,.09,deep*2);for(const s of [-1,1])for(const e of [-1,1])k.box(cedar,s*(half-.16),(top-.1)/2,e*(deep-.13),.11,top-.1,.11)
  // Red felt laid over the boards, hanging a little at the front.
  k.box(0xc8433a,0,top-.01,0,half*1.8,.02,deep*2+.03);k.box(0xc8433a,0,top-.12,deep+.02,half*1.8,.22,.02)
  // An oiled-paper parasol stands behind the seat.
  k.pole(cedar,-half+.05,1.4,-deep+.02,.045,2.8)
  k.within(-half+.05,2.55,-deep+.02,{rx:.1,rz:-.1},()=>{
   const g=new T.ConeGeometry(1.6,.52,20,1,true);k.put(g,0xcc4a3e,0,.12,0,undefined,.02);k.put(g,0xe98f72,0,.1,0,{},0,()=>.7);g.dispose()
   for(let i=0;i<20;i++){const a=i/20*Math.PI*2;k.within(0,0,0,{ry:a},()=>k.box(0x8a352c,0,.135,.8,.018,.018,1.62,{rx:.315}))}
   hoop(k,0xfff0d2,0,.02,0,1.16,.03,{rx:Math.PI/2});k.ball(0x3a2c28,0,.4,0,.07,.08,.07)
  })
  // Banana milk in ice, waiting for whoever comes out of the water.
  turned(k,cypress,half-.32,top,-.12,[[0,0],[.22,0],[.25,.2],[.22,.2],[.2,.06],[0,.06]],16);for(let i=0;i<4;i++){const a=i*1.6;k.pole(0xffe9a0,half-.32+.09*Math.cos(a),top+.2,-.12+.09*Math.sin(a),.05,.2);k.pole(0x67b06a,half-.32+.09*Math.cos(a),top+.31,-.12+.09*Math.sin(a),.046,.025)}
 })
}
function planting(k:Joiner){
 // Stepping stones from the gate to both baths and to the bench.
 const steps:readonly (readonly [number,number])[]=[[-21.3,-184.0],[-21.6,-185.0],[-22.2,-186.0],[-22.0,-187.1],[-22.8,-187.8],[-23.9,-188.2],[-22.5,-189.0],[-22.8,-190.1],[-23.3,-191.2],[-23.8,-192.4]]
 for(const [x,z] of steps){const g=new T.CylinderGeometry(.36+.07*k.roll(),.4,.09,9);g.scale(1.15,1,.88);k.put(g,river[Math.floor(k.roll()*4)]!,x,.035,z,{ry:k.roll()*6});g.dispose()}
 const cloud=(x:number,z:number,s:number,c:number)=>{for(let i=0;i<5;i++){const a=i*2.4;k.ball(i%2?c:c+0x080a04,x+.3*s*Math.cos(a)*(i?1:0),.26*s+.08*(i%3)*s,z+.24*s*Math.sin(a)*(i?1:0),.36*s,.28*s,.33*s)}}
 for(const [x,z,s] of [[-26.6,-183.7,.8],[-27.3,-193.7,1.15],[-34.3,-184.2,.9],[-21.0,-194.5,1]] as const){cloud(x,z,s,0x5f9150);for(let i=0;i<5;i++)k.ball([0xf0839b,0xfff0ee,0xf6a9b9][i%3]!,x+.34*s*Math.cos(i*1.9),.42*s+.07*(i%2),z+.3*s*Math.sin(i*1.9),.055)}
 // A stand of live bamboo in the far corner.
 for(let i=0;i<9;i++){const x=-20.6+.75*((i*.618)%1)*1.6,z=-196.4+.7*((i*.37)%1),h=2.7+1.3*((i*.53)%1),lean=(i%3-1)*.05
  k.pole(0x8fb255,x,h/2,z,.045,h,{rz:lean});for(let j=0;j<5;j++){const a=i+j*2.4,y=h*(.5+.1*j);k.ball(0x7fae4e,x-lean*y+.22*Math.cos(a),y,z+.22*Math.sin(a),.26,.05,.09,{ry:-a,rz:-.35})}}
 // Pails and a folded towel by the rim.
 for(const [x,z] of [[-22.9,-184.4],[-23.25,-184.2],[-33.4,-184.9]] as const){turned(k,cypress,x,0,z,[[0,0],[.14,0],[.165,.2],[.14,.2],[.125,.04],[0,.04]],14);hoop(k,cedarLight,x,.12,z,.158,.011,{rx:Math.PI/2})}
}
export function bathGarden(home:T.Object3D){
 const root=group(home as T.Group),k=railJoiner(967),glow=panes(),lamps=panes()
 root.name='bath-garden';root.scale.set(1/span,1/rise,1/span)
 rocks(k);cypressTub(k);bamboo(k);gateway(k,lamps);for(const [x,z] of stoneLamps)lamp(k,glow,x,z);bench(k,glow);planting(k)
 root.add(k.bake('bath-garden'));glow.light(root,0xffd68a,.12,1.2);lamps.light(root,0xf08a5a,.3,1.25)
 noren(root,'탕탕',1.9,.62,gate.x,2.34,gate.z+.02,3)
 pool(root,rockBath.x,rockBath.water,rockBath.z,rockBath.w-.5,rockBath.d-.5);pool(root,tub.x,tub.water,tub.z,tub.r-.1,tub.r-.1)
 const guest=capybara(root,rockBath.x+rockBath.w-1.15,.02,rockBath.z-.1,-Math.PI/2)
 const pools:Pool[]=[{...rockBath,y:rockBath.water,puffs:13},{x:tub.x,z:tub.z,w:tub.r,d:tub.r,y:tub.water,puffs:6},{x:bathHouse.x-2.9,z:bathHouse.z-2.05,w:.5,d:.5,y:8.35,puffs:4}]
 const steam=steamOver(root,pools)
 return (t:number,p:{x:number,z:number})=>{const near=Math.hypot(p.x-rockBath.x,p.z-rockBath.z)<70;steam(t,near);if(near)guest(t)}
}
