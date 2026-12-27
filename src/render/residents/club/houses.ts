import * as T from 'three'
import {currentAllHomes,clubHomes,type HomeId} from '../../../world/residents/club/homes.ts'
import {archWindow,lamps} from '../../grand-station/kit.ts'
import {slope,type Joiner} from '../../house-kit.ts'
import {placed} from '../../market-square/index.ts'
import {wallSign} from '../../shop-room.ts'
import {litGlass} from '../../window-glow.ts'

import {friendHouses} from '../couple/houses.ts'
import {seoyeonHouse} from './seoyeon-house.ts'
import {hillHome,hillHamletMode} from '../../../world/residents/club/hill-hamlet.ts'
import {highlandLevel} from '../../../world/homestead/highland.ts'
import {rise} from '../../../world/harbor.ts'
import {hillTaeyoungHouse,hillHamletGround} from './hill-hamlet-view.ts'

const white=0xfff8ec,glow=0xffe6ae
export function glass(k:Joiner,g:T.Group,trim:number,x:number,y:number,z:number,w:number,h:number){
 const pane=new T.Mesh(new T.BoxGeometry(w,h,.06));pane.position.set(x,y,z);litGlass(pane,glow,.12,1);g.add(pane)
 for(const s of [-1,1]){k.box(trim,x+s*(w/2+.04),y,z+.03,.09,h+.18,.12);k.box(trim,x,y+s*(h/2+.04),z+.03,w+.18,.09,.12)}
 k.box(trim,x,y,z+.045,.045,h,.04);k.box(trim,x,y,z+.045,w,.045,.04)
}
export function door(k:Joiner,c:number,x:number,z:number,trim:number,w=.92){
 k.box(trim,x,1.12,z,w+.22,1.95,.12);k.box(c,x,1.08,z+.06,w,1.8,.09);k.ball(0xf0c04f,x+w*.33,1.02,z+.13,.05)
 k.box(0xe2d3b4,x,.1,z+.42,w+.5,.18,.72);for(let i=0;i<4;i++)k.box(i%2?0xe6d1ab:0xd2b48c,x+(i%2?.08:-.08),.02,z+1+i*.46,.8,.05,.36,{ry:(i%3-1)*.1},.05)
}
const houses:Record<HomeId,(k:Joiner,g:T.Group)=>void>={
 // A pink town house with a roof terrace always ready for a toast.
 jinju(k,g){
  const pink=0xffc4dd,teal=0x4a8a96
  k.stones(0xd9c7bd,0,0,0,4.5,.26,3,1,.6,0x8a7a80)
  k.clapboard(pink,.26,2.3,2.1,1.3,10,0xd58fae);k.box(white,0,2.62,0,4.5,.16,2.95);k.box(0xb98a66,0,2.72,0,4.3,.06,2.75)
  // The upper room sits to one side of the terrace.
  k.within(-.95,0,-.15,{},()=>{k.box(0xffd9e8,0,3.4,0,2.2,1.4,2.2);k.gable({line:slope(1.4,1.1,5,.3),y:4.1,half:1.25,fill:0xffd9e8,wall:1.1,trim:white,colors:[teal,0x3b7683,0x62a3ae],tile:'round',step:.3})})
  archWindow(k,g,-.95,2.95,.98,.78,.98,1,glow,white)
  for(let i=0;i<8;i++)k.box(white,.42+i*.245,3.02,1.28,.06,.6,.06);k.box(white,1.27,3.34,1.28,1.86,.08,.1);for(let i=0;i<7;i++)k.box(white,2.12,3.02,1.12-i*.36,.06,.6,.06);k.box(white,2.12,3.34,.05,.1,.08,2.4)
  // Terrace table: a jug and two mugs under a parasol.
  k.pole(0x8a5a3a,1.35,2.95,.1,.05,.5);k.pole(0xc98d5c,1.35,3.22,.1,.42,.06);for(const s of [-1,1]){k.pole(0xffd04f,1.35+s*.2,3.34,.16,.07,.18);k.ball(white,1.35+s*.2,3.44,.16,.08,.04,.08)}
  k.pole(0xe9e1d6,1.35,3.95,-.1,.03,1.5);k.cone(0xff8fb8,1.35,4.5,-.1,.95,.42);k.ball(0xffd04f,1.35,4.94,-.1,.07)
  door(k,teal,.1,1.36,white);glass(k,g,white,-1.3,1.45,1.34,.86,.95);glass(k,g,white,1.4,1.45,1.34,.86,.95)
  k.valance([teal,white],.1,2.22,1.86,1.4,8,.18);k.box(teal,.1,2.28,1.62,1.4,.07,.55,{rx:.3})
  for(const x of [-1.3,1.4]){k.box(teal,x,.82,1.5,1.05,.2,.28);for(let i=0;i<6;i++)k.ball([0xff6f9f,0xffe07a,0xffffff][i%3]!,x-.42+i*.17,.99+.04*(i%2),1.54,.09)}
  // Her yellow twinkle over the door.
  k.cone(0xffe23c,-2,4.78,1.05,.15,.34);k.cone(0xffe23c,-2,4.44,1.05,.15,.34,{rx:Math.PI})
  lamps(g,0xffb3d6,Array.from({length:11},(_,i)=>[.35+i*.18,3.62-.16*Math.sin(i/10*Math.PI),1.3] as const),.05,.35,1.6)
  wallSign(g,'진주네',1.5,.44,.1,2.62,1.52,['#fff8ec','#e58bb0','#2c5f6b'])
 },
 // The club's headquarters, with the chairman's shades on the gable.
 beomjin(k,g){
  const navy=0x565a78,green=0x0d6a3c,yellow=0xffd93b
  k.stones(0xb9bcc6,0,0,0,4.6,.3,3.1,1,.6,0x6a6d7c)
  k.clapboard(navy,.3,2.45,2.15,1.35,9,0x3b3e55)
  k.gable({line:slope(2.6,2,7,.18),y:2.72,half:2.3,fill:0x646988,wall:2.2,trim:white,colors:[green,0x0a5630,0x178049],tile:'square',step:.3})
  // Shades as wide as the house.
  for(const s of [-1,1]){k.within(s*.68,3.42,2.34,{},()=>{k.loft(0x0e0e13,[[-.4,.12,.05],[-.36,.32,.07],[-.2,.5,.09],[.05,.58,.1],[.2,.6,.1],[.23,.58,.08]],5);for(const d of [-.16,.1])k.box(0xffffff,d,-.06,.11,.045,.42,.02,{rz:-.6})});k.box(0x0e0e13,s*1.36,3.59,2.3,.24,.08,.1,{rz:-s*.2})}
  k.box(0x0e0e13,0,3.58,2.34,.3,.09,.08)
  door(k,green,0,1.4,white,1);glass(k,g,white,-1.45,1.5,1.4,.84,.9);glass(k,g,white,1.45,1.5,1.4,.84,.9)
  // A finish line in front, with two flags and a winners' step.
  for(const s of [-1,1]){k.pole(white,s*2.1,1.4,2,.05,2.8);k.ball(yellow,s*2.1,2.86,2,.1);for(let i=0;i<12;i++)k.box((i+(i/3|0))%2?white:0x17171b,s*2.1+s*(.14+(i%3)*.18),2.62-(i/3|0)*.16,2,.18,.16,.03)}
  for(let i=0;i<16;i++)for(const r of [0,1])k.box((i+r)%2?white:0x17171b,-1.5+i*.2,.03,2.28+r*.2,.2,.04,.2,undefined,0)
  for(const [x,h,c] of [[-1.95,.34,0xc6ccd6],[-1.45,.5,yellow]] as const)k.box(c,x,h/2,1.72,.46,h,.4)
  // Dumbbells and a rain barrel by the wall.
  for(const [i,z] of [.4,-.1].entries()){k.pole(0x9aa0ad,2.42,.16+i*0,z,.035,.5,{rx:Math.PI/2});for(const s of [-1,1])k.pole(0x2b2d38,2.42,.16,z+s*.2,.15,.1,{rx:Math.PI/2})}
  k.barrel(green,0x3b3e55,1.75,1.75,.55)
  lamps(g,0xfff0b0,[[-1.2,2.5,2.36],[1.2,2.5,2.36]],.09,.35,1.7)
  wallSign(g,'DKRC 본부',2.1,.5,0,2.62,2.36,['#45475a','#ffd93b','#fffefa'])
 },
 // A brown cottage under a heavy straw roof that looks ready for a nap.
 taeyoung(k,g){
  const brown=0x8a5c2c,cream=0xf6e7c9,straw=0xd9b36a
  k.stones(0xc9b48f,0,0,0,4.4,.3,3,2,.5,0x7d6a4c)
  k.clapboard(cream,.3,1.95,2.05,1.3,8,0xcdb88f);for(const s of [-1,1])for(const e of [-1,1])k.box(brown,s*2.03,1.25,e*1.28,.18,1.95,.18)
  // The thatch hangs low like a fringe, parted in the middle.
  k.gable({line:slope(2.75,1.9,8,.05),y:2.2,half:2.15,fill:cream,wall:2.05,trim:brown,colors:[straw,0xc79c55,0xe4c380],tile:'straw',step:.26})
  // Two sleepy eyes and a small smile on the gable.
  for(const s of [-1,1]){for(let i=0;i<3;i++)k.box(0x2b1d12,s*.5,2.98+i*.075,2.17,.42,.045,.05,{rz:s*.05*(i-1)});k.box(0x47382b,s*.52,3.3,2.17,.3,.08,.05,{rz:-s*.12});k.ball(0xff8a94,s*.86,2.84,2.17,.12,.06,.03)}
  k.tube(0x2b1d12,.028,[[-.3,2.72,2.18],[-.15,2.66,2.19],[0,2.72,2.19],[.15,2.66,2.19],[.3,2.72,2.18]])
  door(k,brown,-.2,1.35,0x5d3c1c);glass(k,g,brown,-1.38,1.35,1.34,.8,.8);glass(k,g,brown,1.2,1.35,1.34,.9,.8)
  // The hammock between two posts is his favourite room.
  for(const x of [1.05,2.5])k.pole(0x6d4a2a,x,.62,2.15,.07,1.24)
  for(let i=0;i<9;i++){const u=i/8*2-1;k.box(i%2?0xe8745c:0xfff1d8,1.775+u*.6,.5+.42*u*u,2.15,.165,.05,.62,{rz:Math.atan(1.4*u)*.75})}
  k.ball(0xfff8ec,1.33,.78,2.15,.16,.09,.24)
  k.stones(0xb59f7c,-1.2,3.2,-.6,.6,1.3,.6,6,.24,0x6d5a40);k.box(0xd5c09a,-1.2,4.54,-.6,.74,.13,.74)
  // Zzz from the chimney.
  for(const [i,r] of [.13,.18,.24].entries()){const x=-1+i*.24,y=4.95+i*.42;k.box(white,x,y+r,-.6,r*2,.09,.09);k.box(white,x,y,-.6,r*2.5,.09,.09,{rz:.75});k.box(white,x,y-r,-.6,r*2,.09,.09)}
  k.woodpile(0x9b6240,0xe9bd84,-2.3,.1,Math.PI/2);k.pot(0xc9784e,0x4d9450,0xffc55f,-1.9,1.8,1.3)
  lamps(g,0xffdf9a,[[-.86,1.95,1.55]],.1,.35,1.7)
  wallSign(g,'태영이네',1.35,.38,-.2,2.2,2.2,['#fff1d8','#8a5c2c','#4d3320'])
 },
 seoyeon:seoyeonHouse,...friendHouses
}
export function clubHouses(home:T.Object3D){
 const pilot=hillHamletMode()
 for(const h of currentAllHomes()){
  if(pilot&&h.id==='taeyoung'){hillTaeyoungHouse(home);continue}
  const g=placed(home,h,'club-home-'+h.id,311+h.id.length,houses[h.id])
  const plot=pilot&&hillHome(h.id)
  if(plot){
   g.position.y=highlandLevel/rise
   if(plot.door.z<plot.z)g.rotation.y=Math.PI
  }
 }
 if(!pilot)return
 hillHamletGround(home)
 // The former NPC house locations are low, walkable green stepping pads.
 for(const h of clubHomes.filter(p=>hillHome(p.id)))placed(home,h,'club-green-'+h.id,611+h.id.length,k=>{
  for(let i=0;i<5;i++)k.box([0xe6d9bd,0xd8c6a8][i%2]!,.15*Math.sin(i),.025,-1.3+i*.67,.75,.05,.57,{ry:.05*Math.sin(i*2)},.04)
 })
}
