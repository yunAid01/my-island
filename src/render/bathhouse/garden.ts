import * as T from 'three'
import {bathHouse,fences,footBath,gate,islet,restBench,rockBaths,steps,stoneLamps,tub,tubs} from '../../world/bathhouse/site.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {hoop,panes,type Panes} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {slope} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'
import {cane,cedar,cedarLight,cypress,noren,paperLantern,railJoiner,river,slate,turned} from './kit.ts'
import {lamp} from './lamp.ts'
import {cypressTub,fallen,footWarmer,great,rocks,water} from './pools.ts'
import {capybara} from './capybara.ts'
import {steamOver,type Pool} from './steam.ts'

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
 for(const line of steps)line.slice(1).forEach(([u,v],i)=>{
  const [a,b]=line[i]!,n=Math.round(Math.hypot(u-a,v-b)/1.02)
  for(let j=0;j<n;j++){const g=new T.CylinderGeometry(.36+.07*k.roll(),.4,.09,9);g.scale(1.15,1,.88);k.put(g,river[Math.floor(k.roll()*4)]!,a+(u-a)*j/n+.12*(k.roll()-.5),.035,b+(v-b)*j/n+.16*(k.roll()-.5),{ry:k.roll()*6});g.dispose()}
 })
 const cloud=(x:number,z:number,s:number,c:number)=>{for(let i=0;i<5;i++){const a=i*2.4;k.ball(i%2?c:c+0x080a04,x+.3*s*Math.cos(a)*(i?1:0),.26*s+.08*(i%3)*s,z+.24*s*Math.sin(a)*(i?1:0),.36*s,.28*s,.33*s)}}
 for(const [x,z,s] of [[-28.6,-181.9,1],[-13.2,-182.3,1.1],[-25.4,-197.6,1.15],[-10.6,-197.6,1],[-33.5,-193,1.1],[-.4,-183.6,.9],[1.7,-186.9,.8],[-27.6,-168.6,1.1],[-24.9,-162.9,1]] as const){cloud(x,z,s,0x5f9150);for(let i=0;i<5;i++)k.ball([0xf0839b,0xfff0ee,0xf6a9b9][i%3]!,x+.34*s*Math.cos(i*1.9),.42*s+.07*(i%2),z+.3*s*Math.sin(i*1.9),.055)}
 // A stand of live bamboo in the far corner.
 for(let i=0;i<12;i++){const x=-32.6+1.9*((i*.618)%1),z=-196.4+1.1*((i*.37)%1),h=2.7+1.3*((i*.53)%1),lean=(i%3-1)*.05
  k.pole(0x8fb255,x,h/2,z,.045,h,{rz:lean});for(let j=0;j<5;j++){const a=i+j*2.4,y=h*(.5+.1*j);k.ball(0x7fae4e,x-lean*y+.22*Math.cos(a),y,z+.22*Math.sin(a),.26,.05,.09,{ry:-a,rz:-.35})}}
 // Pails and a folded towel by the rim.
 for(const [x,z] of [[-23.7,-185.6],[-24.1,-185.35],[-28.4,-183.7],[-11.4,-185.2],[-5.6,-186.7],[-3.6,-191.1]] as const){turned(k,cypress,x,0,z,[[0,0],[.14,0],[.165,.2],[.14,.2],[.125,.04],[0,.04]],14);hoop(k,cedarLight,x,.12,z,.158,.011,{rx:Math.PI/2})}
}
export function bathGarden(home:T.Object3D){
 const root=group(home as T.Group),k=railJoiner(967),glow=panes(),lamps=panes()
 root.name='bath-garden';root.scale.set(1/span,1/rise,1/span)
 for(const b of rockBaths)rocks(k,b);great(k,glow);fallen(k);for(const c of tubs)cypressTub(k,c);footWarmer(k)
 bamboo(k);gateway(k,lamps);for(const [x,z] of stoneLamps)lamp(k,glow,x,z);bench(k,glow);planting(k)
 root.add(k.bake('bath-garden'));glow.light(root,0xffd68a,.12,1.2);lamps.light(root,0xf08a5a,.3,1.25)
 noren(root,'탕탕',1.9,.62,gate.x,2.34,gate.z+.02,3)
 const [big,small]=rockBaths,pools:Pool[]=[
  ...rockBaths.map((b,i)=>({x:b.x,z:b.z,w:b.w,d:b.d,y:b.water,puffs:i?9:26})),...tubs.map(c=>({...c,w:tub.r,d:tub.r,y:tub.water,puffs:4})),
  {x:footBath.x,z:footBath.z,w:footBath.w,d:footBath.d,y:footBath.water,puffs:4},{x:bathHouse.x-2.9,z:bathHouse.z-2.05,w:.5,d:.5,y:8.35,puffs:4}]
 water(root,[...rockBaths.map(b=>[b.x,b.water,b.z,b.w-.5,b.d-.5] as const),...tubs.map(c=>[c.x,tub.water,c.z,tub.r-.1,tub.r-.1] as const)],[footBath.x,footBath.water,footBath.z,footBath.w-.15,footBath.d-.15])
 const guests=[capybara(root,big.x+big.w-1.4,.02,big.z-.1,-Math.PI/2),capybara(root,islet.x+2.3,.02,islet.z+.7,.5),capybara(root,small.x+.5,.02,small.z-.2,.4)]
 const steam=steamOver(root,pools)
 return (t:number,p:{x:number,z:number})=>{const near=Math.hypot(p.x-big.x,p.z-big.z)<70;steam(t,near);if(near)guests.forEach((g,i)=>g(t+i*2.7))}
}
