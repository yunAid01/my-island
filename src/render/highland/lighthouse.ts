import * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {climb,onTower,seaSeats,tower} from '../../world/homestead/lighthouse.ts'
import {rise,span} from '../../world/harbor.ts'
import {archWindow,lamps,lathe,warm} from '../grand-station/kit.ts'
import {joiner,type Joiner} from '../house-kit.ts'
import {wallSign} from '../shop-room.ts'
import {group} from '../toys.ts'
import {glowing} from '../plaza-gardens/room-kit.ts'

const white=0xfffaf0,coral=0xf0705c,stone=0xe6dcc8,oak=0xb9814f,brass=0xeab54c,navy=0x33475c,H=tower.height
const ring=(a:number,r:number):[number,number]=>[r*Math.sin(a),r*Math.cos(a)]
// White and coral bands, like a stick of seaside rock.
function body(k:Joiner,g:T.Group){
 for(let i=0;i<5;i++)lathe(k,i%2?coral:white,0,i*2-.1,0,[[3.98-.02*i,0],[3.96-.02*i,1.98],[3.9,2.0]],48)
 for(const [a,y] of [[0,3.2],[0,6.6],[2.2,6.3],[4.1,1.9]] as const){const side=group(g);side.rotation.y=a;k.within(0,0,0,{ry:a},()=>archWindow(k,side,0,y,3.94,.9,1.5,1,warm,0xe3c793))}
}
// The steps wind once round the tower on little arches, rail outside.
function spiral(k:Joiner,posts:[number,number,number][]){
 const n=74,step=(tower.end-tower.start)/n
 for(let i=0;i<n;i++){
  const a=tower.start+(i+.5)*step,y=climb(a),[x,z]=ring(a,4.86)
  k.within(x,y,z,{ry:a},()=>{k.box(i%2?stone:0xd9cdb6,0,-.16,0,step*5.6+.05,.34,1.78,undefined,.03);k.box(0xfff6e4,0,.02,0,.07,.03,1.6)})
  if(i%3===0){const [u,v]=ring(a,5.86);k.pole(white,u,y+.5,v,.05,1.05);k.ball(brass,u,y+1.06,v,.075)}
  if(i%9===4&&y>1.2){const [u,v]=ring(a,5.3);k.pole(white,u,(y-.3)/2,v,.15,y-.3);k.box(0xe3c793,u,y-.42,v,.5,.2,.5,{ry:a});k.box(stone,u,.12,v,.56,.26,.56,{ry:a})}
  if(i%12===6){const [u,v]=ring(a,5.86);k.pole(navy,u,y+1.5,v,.035,1);posts.push([u,y+2.08,v])}
 }
 const path=(lift:number)=>Array.from({length:50},(_,i):[number,number,number]=>{const a=tower.start+i/49*(tower.end-tower.start),[x,z]=ring(a,5.86);return [x,climb(a)+lift,z]})
 k.tube(coral,.06,path(1.0),7);k.tube(white,.035,path(.55),5)
 // Landing between the last step and the deck.
 for(let i=0;i<7;i++){const a=tower.end+(i+.5)*(tower.gate-tower.end)/7,[x,z]=ring(a,4.8);k.box(i%2?stone:0xd9cdb6,x,H-.16,z,.66,.34,2.3,{ry:a});if(i%2){const [u,v]=ring(a,5.86);k.pole(white,u,H+.5,v,.05,1.05);k.ball(brass,u,H+1.06,v,.075)}}
 const last=(lift:number)=>Array.from({length:9},(_,i):[number,number,number]=>{const a=tower.end+i/8*(tower.gate-tower.end),[x,z]=ring(a,5.86);return [x,H+lift,z]})
 k.tube(coral,.06,last(1),7);k.tube(white,.035,last(.55),5)
 for(const y of [.55,1])k.tube(y>.9?coral:white,y>.9?.06:.035,[[...ring(tower.gate,3.8),0],[...ring(tower.gate,5.86),0]].map(([x,z])=>[x!,H+y,z!]),6)
 const [u,v]=ring(tower.gate-.05,5.3);k.pole(white,u,H/2-.2,v,.2,H-.4);k.box(0xe3c793,u,H-.42,v,.6,.2,.6)
}
function deck(k:Joiner,g:T.Group,posts:[number,number,number][]){
 lathe(k,0x7a4f30,0,H-.3,0,[[0,0],[4.04,0],[4.04,.27],[0,.27]],48)
 for(let i=-12;i<=12;i++){const x=i*.3,l=Math.sqrt(Math.max(0,3.86**2-x*x));k.box([0xd6aa7a,0xc99a6a,0xe0b98a][(i+12)%3]!,x,H-.01,0,.28,.05,l*2)}
 for(let i=0;i<46;i++){const a=i/46*Math.PI*2;if(a>tower.end-.02&&a<tower.gate+.02)continue;const [x,z]=ring(a,3.8);k.pole(white,x,H+.5,z,.035,.98);if(i%6===2){k.pole(oak,x,H+.6,z,.07,1.2);k.ball(brass,x,H+1.24,z,.1)}}
 const loop=(y:number)=>Array.from({length:44},(_,i):[number,number,number]=>{const a=tower.gate+.02+i/43*(Math.PI*2-(tower.gate-tower.end)-.04),[x,z]=ring(a,3.8);return [x,H+y,z]})
 k.tube(coral,.07,loop(1.02),8);k.tube(white,.035,loop(.12),5)
 // The lantern: a glass room on slim legs, so nothing hides the horizon.
 k.pole(white,0,H+.28,0,.62,.6);k.pole(coral,0,H+.6,0,.7,.1)
 for(let i=0;i<8;i++){const [x,z]=ring(i*Math.PI/4+.39,.56);k.pole(navy,x,H+1.7,z,.03,2.1)}
 lathe(k,coral,0,H+2.72,0,[[1.02,0],[1.06,.08],[.86,.42],[.5,.78],[.16,.98],[0,1.0]],32);lathe(k,brass,0,H+3.68,0,[[0,0],[.12,0],[.05,.12],[.16,.28],[.04,.42],[.03,.9],[0,.92]],12)
 posts.push([0,H+4.55,0])
 for(const s of seaSeats)k.within(s.x-tower.x,H,s.z-tower.z,{ry:s.yaw},()=>{
  k.box(0xf7ecd8,0,.24,-.06,1.02,.12,.62,undefined,.05);for(const e of [-1,1])for(const z of [-.28,.16])k.pole(oak,e*.42,.1,z,.04,.24)
  k.box(0x8fc9d8,0,.34,-.02,.92,.12,.54,undefined,.06);k.box(0xf7ecd8,0,.66,-.34,1.02,.62,.1,{rx:-.16},.05);k.box(0xffd98a,-.26,.6,-.2,.36,.32,.13,{rx:-.2,rz:.12},.06)
 })
 k.within(...((p:[number,number])=>[p[0],H,p[1]] as const)(ring(4.4,2.7)),{},()=>{k.pot(0xd98f5a,0x4d9450,0xff8fab,0,0,1.5)})
 const lens=new T.Mesh(new T.SphereGeometry(.42,20,14),glowing(0xfff0b0,1.6));lens.scale.y=1.5;lens.position.y=H+1.65;g.add(lens)
}
export function lighthouse(home:T.Object3D){
 const g=group(home,tower.x/span,highlandLevel/rise,tower.z/span);g.scale.set(1/span,1/rise,1/span);g.name='sea-lighthouse'
 const core=group(g),posts:[number,number,number][]=[]
 const a=joiner(953),b=joiner(957),c=joiner(959)
 body(a,core);core.add(a.bake('tower-body'))
 b.stones(0xd2c6b2,0,.04,0,12.6,.24,12.6,1,.7,0x8d7a66)
 spiral(b,posts);deck(c,g,posts);g.add(b.bake('tower-steps'),c.bake('tower-deck'));lamps(g,0xffe6ae,posts,.14,.5,2.6)
 wallSign(core,'바다 편지 등대',2.5,.52,0,2.3,4.02,['#fff8ec','#eab54c','#33475c'])
 // Two soft beams turn over the water after dusk.
 const beam=group(g,0,H+1.65,0),ray=new T.MeshBasicMaterial({color:0xfff2bf,transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 for(const s of [-1,1]){const cone=new T.Mesh(new T.CylinderGeometry(.25,2.1,16,20,1,true).translate(0,-8,0).rotateX(-Math.PI/2),ray);cone.rotation.y=s>0?0:Math.PI;beam.add(cone)}
 // Seen from the south, the tower turns to glass while somebody climbs behind it.
 const skins:T.Material[]=[];const panes:T.Object3D[]=[];core.traverse(o=>{if(!(o instanceof T.Mesh))return;if((o.material as T.Material).name==='lit-glass'){panes.push(o);return}const m=(o.material as T.Material).clone();m.userData.solid=m.transparent;o.material=m;skins.push(m)})
 let clear=0
 return (t:number,p:{x:number,y:number,z:number})=>{
  beam.rotation.y=t*.35
  const behind=onTower(p.x,p.z,2)&&p.z<tower.z+2&&p.y<highlandLevel+H-.2
  const next=T.MathUtils.lerp(clear,behind?1:0,.12);if(Math.abs(next-clear)<.0005)return
  clear=next;for(const o of panes)o.visible=clear<.5;for(const m of skins){m.opacity=1-.82*clear;m.transparent=clear>.02||!!m.userData.solid;m.depthWrite=clear<.3}
 }
}
