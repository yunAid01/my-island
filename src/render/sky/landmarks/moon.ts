import * as T from 'three'
import {type Mason,PI,cos,mason,sides,sin,tau} from './mason.ts'
import {type Floor,shard,top} from './terrace.ts'
import {motes} from './motes.ts'

// The crescent observatory: a round house of pale stone whose dome follows the
// stars, a planet that rides its rail, and a crescent held up on a mast.
const stone=[0xcac3ea,0xb9b1df,0xd9d3f2,0xaaa1d4],shade=0x7a70ab,night=0x3b3c86,gold=0xf4c95e,silver=0xe6e9fb,warm=0xffe08a,glass=[0x9fe6ff,0xd9b4ff,0x86a8ff]
export const moonFloor:Floor={wall:[0x8d84bd,0x9b92c9,0x7f76af],kerb:stone,slab:[0xc3bce6,0xb5addb,0xd0caee],trim:gold,lamp:warm,crystal:glass}
const z0=-.45,wall=2.7,rail=top+3.35

function drum(k:Mason){
 const r=2.25,n=20,rows=5,tall=wall/rows
 k.lathe(shade,0,top,z0,[[2.55,0],[2.55,.22],[r-.05,.3],[r-.05,wall]],28)
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=(i+(j%2)/2)*tau/n;if(j<4&&cos(a)>.94)continue;k.tile(k.pick(stone),r*sin(a),top+(j+.5)*tall,z0+r*cos(a),tau*r/n-.035,tall-.035,{ry:a,rx:PI/2},.06)}
 k.as({gloss:.4},()=>k.lathe(silver,0,top+wall,z0,[[r-.02,-.1],[r+.22,0],[r+.24,.16],[r+.1,.24],[0,.24]],36))
 const arch=(w:number,h:number)=>[[-w,0],[w,0],[w,h*.6],[w*.7,h*.87],[0,h],[-w*.7,h*.87],[-w,h*.6]] as const,z=z0+r-.05
 k.panel(silver,0,top,z,.46,arch(.78,2.1));k.panel(night,0,top,z+.05,.46,arch(.6,1.88))
 k.as({glow:.9},()=>{k.panel(warm,0,top+1.36,z+.27,.06,Array.from({length:10},(_,i)=>{const q=i%2?.09:.2;return [q*sin(i*PI/5),q*cos(i*PI/5)] as const}),undefined,.01)});k.as({gloss:.8},()=>k.orb(gold,.36,top+.8,z+.3,.055,8))
 for(const a of [.95,-.95,2.2,-2.2])k.within(r*sin(a),top+1.6,z0+r*cos(a),{ry:a},()=>{k.lathe(silver,0,0,-.04,[[0,.1],[.42,.1],[.45,0]],18,{rx:PI/2});k.as({glow:1},()=>k.lathe(warm,0,0,.02,[[0,.09],[.31,.09],[.33,0]],18,{rx:PI/2}));for(const b of [0,PI/2])k.block(night,0,0,.13,.035,.62,.03,{rz:b,s:[1,1,1]},.01)})
 // The rail for the planet stands on six brackets out of the cornice.
 k.as({gloss:.7},()=>{k.ring(gold,0,rail,z0,3.02,.05,{rx:PI/2},44);for(let i=0;i<6;i++){const a=(i+.5)*tau/6;k.sweep(gold,[[2.3*sin(a),top+wall+.05,z0+2.3*cos(a)],[2.75*sin(a),top+wall+.1,z0+2.75*cos(a)],[3.02*sin(a),rail,z0+3.02*cos(a)]],()=>.05,5,6)}})
}
function dome(group:T.Object3D){
 const d=mason(23),R=2.08,arc=(from:number,to:number,r:number,n=10)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [r*cos(a),r*sin(a)] as [number,number]})
 d.as({gloss:.5},()=>{
  // A shell with a slot cut from brow to crown; ribs of gold frame it.
  const g=new T.SphereGeometry(R,40,12,.235+PI/2,tau-.47,0,PI/2);d.put(g,p=>Math.floor((p.y/R)*9)%2?night:0x474998)
  d.lathe(silver,0,-.02,0,[[R-.1,0],[R+.1,0],[R+.1,.18],[R,.22]],36)
  for(const s of sides)d.sweep(gold,arc(.06,1.5,R+.02).map(([x,y])=>[s*.49*Math.min(1,x/R*1.05),y,x*.973] as const),()=>.06,14,6)
  for(let i=1;i<8;i++){const a=i*tau/8;d.sweep(gold,arc(.08,1.54,R+.005,6).map(([x,y])=>[x*sin(a),y,x*cos(a)] as const),()=>.032,10,4)}
  d.orb(gold,0,R+.02,0,[.3,.12,.3],12)
 })
 d.as({glow:.75},()=>d.orb(0x8f7cf0,0,.35,0,[1.6,1.35,1.6],16))
 // The telescope leans out through the slot on its own fork.
 d.within(0,.75,.5,{rx:.92},()=>{d.as({gloss:.7},()=>{d.lathe(silver,0,0,0,[[.3,0],[.3,1.1],[.38,1.14],[.38,2.35],[.46,2.4],[.46,2.62],[.38,2.62],[.36,2.45],[0,2.44]],18);for(const y of [.35,1.12,2.0])d.ring(gold,0,y,0,y>1.1?.39:.31,.045,{rx:PI/2},20)});d.as({glow:.6,gloss:.95},()=>d.orb(0x9fe6ff,0,2.47,0,[.35,.09,.35],14))})
 for(const s of sides)d.block(gold,s*.42,.1,.55,.1,1.0,.24)
 const m=d.finish(group,'dome',{cap:0xffffff,day:.3,grain:.15});m.position.set(0,top+wall+.24,z0)
 return m
}
function crescent(k:Mason){
 // One arc inside another; it hangs in a fork, bolted at its back.
 const shape=new T.Shape();shape.absarc(0,0,1.55,.62,tau-.62,false);shape.absarc(.86,0,1.0,tau-1.12,1.12,true)
 const y=top+8.0,x=-2.55,z=-2.45
 k.lathe(shade,x,top,z,[[.5,0],[.5,.2],[.26,.4],[.17,.6],[.13,6.1],[0,6.1]],12);k.as({gloss:.7},()=>{for(const h of [2.4,4.2])k.ring(gold,x,top+h,z,.17,.05,{rx:PI/2},12);k.sweep(gold,[[x,top+6,z],[x-.55,top+6.5,z],[x-.3,top+6.75,z]],()=>.09,6,6);k.sweep(gold,[[x,top+6,z],[x+.45,top+6.35,z],[x+.35,top+6.62,z]],()=>.09,6,6)})
 k.as({glow:.62,gloss:.4},()=>k.panel(0xffe89a,x,y,z,.46,shape,{rz:.5},.13))
 k.as({glow:.6,gloss:.5},()=>{const px=x+.98,py=y+1.02;k.post(gold,px,py-.72,z,.012,.012,.5,4);k.panel(0xfff2bd,px,py-.95,z,.12,Array.from({length:10},(_,i)=>{const q=i%2?.12:.27;return [q*sin(i*PI/5),q*cos(i*PI/5)] as const}),undefined,.03)})
}
function keepsakes(k:Mason){
 // Bottles for starlight, one of them with a second star, and the letter box.
 k.within(3.35,top,2.2,{ry:-.3},()=>{k.block(shade,0,0,0,1.5,.5,.62);k.as({cap:0},()=>k.block(stone[2]!,0,.5,0,1.62,.1,.74))
  for(let i=0;i<4;i++){const x=(i-1.5)*.36,h=.42+.1*sin(i*2);k.as({gloss:.9,glow:.45},()=>k.lathe(glass[i%3]!,x,.6,0,[[0,0],[.13,0],[.14,h*.6],[.05,h*.8],[.05,h],[0,h]],10));k.orb(0xa8794f,x,.6+h+.02,0,[.055,.05,.055],6)}})
 k.within(-3.6,top,2.3,{ry:.35},()=>{k.post(shade,0,0,0,.09,.07,.95,8);k.block(night,0,.92,0,.62,.36,.46);k.lathe(night,0,1.28,-.23,[[.31,0],[.31,.46]],16,{rx:PI/2,s:[1,1,1]});k.lathe(silver,0,1.28,.2,[[0,.05],[.32,.05],[.32,0]],16,{rx:PI/2});k.block(gold,0,1.12,.23,.34,.05,.05,undefined,.01);k.panel(0xffffff,.02,1.12,.3,.03,[[-.13,0],[.13,0],[.13,.16],[-.13,.16]],{rx:.3},.005)})
 for(const s of sides)k.as({gloss:.8,glow:.3},()=>{for(let i=0;i<4;i++)shard(k,k.pick(glass),s*(4.3-.3*i),top-.05,-2.4+.35*i%.8,.19,.6+.8*k.roll(),{rz:-s*(.3-.2*i),rx:-.15})})
}
export function moon(k:Mason,group:T.Object3D){
 drum(k);crescent(k);keepsakes(k)
 const turning=dome(group),p=mason(29)
 p.as({gloss:.5,glow:.35},()=>{p.orb(q=>Math.abs(q.y+.1*q.x)<.2?0xffb98a:q.y>0?0xf58fb0:0xc87fd8,0,.42,0,.34,14);p.ring(gold,0,.42,0,.52,.035,{rx:1.25,ry:.2},24);p.post(gold,0,-.02,0,.05,.05,.14,6);p.orb(gold,0,0,0,.09,8)})
 const planet=p.finish(group,'planet',{cap:0xffffff,day:.35})
 const dust=motes(group,Array.from({length:24},(_,i)=>[4.6*sin(i*2.4)*((i%6+3)/8),top+.4+(i%6)*.8,3*cos(i*2.4),.035+.02*(i%3)] as const),[0xfff2b0,0xbfe8ff,0xe8c8ff],{rise:3.4,wide:.6,sway:.25,every:9,glow:.85})
 return (t:number)=>{
  turning.rotation.y=.55*sin(t*.12);const a=t*.22;planet.position.set(3.02*sin(a),rail+.05,z0+3.02*cos(a));planet.rotation.y=t*.6;dust(t)
 }
}
