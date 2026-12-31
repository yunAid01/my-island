import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides,PI,tau,sin,cos} from '../../sky/landmarks/mason.ts'
import {bracing,edge,fittings,foot,free,planking,railing,sagging,stallFloor,type Dock,type Timber} from './frame.ts'

// 사막섬: sun-bleached boards, sandstone posts with a tile band, brass lamps,
// a woven runner and strings of cloth in the evening wind.
const wood:Timber={boards:[0xdca767,0xcf9756,0xe8bb80],beam:0x9c6843,trim:0xb67c4a,nail:0x7a4c2c,cap:.2}
const sand=0xe9c48a,brass=0xe3aa45,tile=[0x2f9fa0,0x3bb6ad,0x2c86a0],flag=[0xd9563f,0xf4c04f,0x2f9fa0,0xfff0d0]
export function desertDock(k:Mason,d:Dock){
 planking(k,d,wood);bracing(k,d,wood.beam);runner(k,d)
 const pile=(x:number,z:number)=>{const low=foot(d,x,z);k.post(wood.beam,x,low,z,.17,.15,-low-.14,8)}
 stallFloor(k,d,wood,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.6,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*edge,h=last?1.1:.95
  k.block(wood.beam,x,-.45,z,.26,.45,.26,{},.03);k.block(sand,x,0,z,.32,h-.22,.32,{},.05)
  k.as({gloss:.7},()=>{for(let j=0;j<4;j++){const a=j*PI/2;for(const u of [-1,1])k.gem(tile[(i+j)%3]!,x+.165*sin(a)+u*.075*cos(a),h-.38,z+.165*cos(a)-u*.075*sin(a),.06,.075,.02,{ry:a})}})
  k.block(0xf4d8a6,x,h-.22,z,.4,.09,.4,{},.03)
  if(last)lamp(k,x,h-.13,z);else k.lathe(sand,x,h-.13,z,[[0,.27],[.05,.21],[.14,.12],[.13,.04],[.17,0],[0,0]],10)
 }})
 railing(d,(s,a,b)=>{
  const line=sagging([s*edge,.8,a],[s*edge,.8,b],.13,6);k.sweep(0xf6e3bd,line,()=>.022,6,4)
  for(let i=1;i<line.length;i++){const p=line[i-1]!,q=line[i]!;k.panel(flag[i%4]!,s*edge,(p[1]+q[1])/2,(p[2]+q[2])/2,.022,[[-.13,0],[0,-.3],[.13,0]],{ry:PI/2,rx:s*.14},.004)}
 })
 // Water jars wait on the shore side for the next caravan.
 if(d.bed(-1.2,.5)>-1.6)for(const [x,z,s,c] of [[-1.62,1.1,1,0xc9704a],[-1.68,1.62,.72,0x2f9fa0]] as const)
  k.lathe(c,x,0,z,[[0,.0],[.12*s,0],[.21*s,.16*s],[.22*s,.3*s],[.12*s,.45*s],[.1*s,.52*s],[.15*s,.57*s],[.1*s,.56*s],[0,.5*s]],12)
 fittings(k,d,0x7a4c2c,0xe6cf9a,wood.beam)
}
function runner(k:Mason,d:Dock){
 const from=.9,to=d.length-1.9,n=Math.round((to-from)/.42),step=(to-from)/n
 k.steady(.02,()=>{for(let i=0;i<n;i++){
  const z=from+(i+.5)*step;k.tile(i%4===3?0xf4c04f:i%4===1?0xa93b3b:0xbd4a3f,0,.022,z,1.3,step+.01,{},.03)
  for(const s of sides)k.tile(0x2b7f8c,s*.71,.022,z,.14,step+.01,{},.03)
  if(i%2)k.tile(0xf6e3bd,0,.032,z,.24,.24,{ry:PI/4},.008)
 }})
 for(const [z,s] of [[from,-1],[to,1]] as const)for(let i=-7;i<=7;i++)k.block(0xf6e3bd,i*.1,0,z+s*.07,.035,.018,.15,{ry:.1*(k.roll()-.5)})
}
function lamp(k:Mason,x:number,y:number,z:number){
 k.as({glow:1},()=>k.orb(0xffd27a,x,y+.21,z,[.13,.16,.13],10))
 k.as({gloss:.8},()=>{
  k.lathe(brass,x,y,z,[[0,0],[.16,.01],[.1,.05],[.0,.06]],10)
  for(let i=0;i<6;i++){const a=i*tau/6;k.sweep(brass,[[x+.09*sin(a),y+.05,z+.09*cos(a)],[x+.175*sin(a),y+.2,z+.175*cos(a)],[x+.08*sin(a),y+.38,z+.08*cos(a)]],()=>.016,4,4)}
  k.lathe(brass,x,y+.36,z,[[0,.27],[.02,.2],[.05,.13],[.15,.03],[.14,0],[0,0]],10)
 })
}
