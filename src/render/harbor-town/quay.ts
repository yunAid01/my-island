import {tileGeometry} from '../draw-savings.ts'
import {joiner} from '../house-kit.ts'
import type * as T from 'three'
import {eastSteps,quays,westSteps} from '../../world/harbor-town/quay.ts'
import {blue,brass,floor,lampPost,railing,seaWall,stone,type Lamps} from './masonry.ts'

const deck=-.56
// All paving, sea walls, steps and railings, with y 0 on the pier deck.
export function quayMasonry(parent:T.Object3D,glow:Lamps){
 const k=joiner(907),{lane,plaza,mole,west,link}=quays
 floor(k,7.35,13.6,94.9,107.4);floor(k,link.left+.2,7.45,link.back,link.front,.6)
 floor(k,13.6,36,94.9,111.9,1.5);floor(k,11.2,13.6,107.4,111.9);floor(k,36,56,108.4,111.9,1.2)
 floor(k,-45.5,-9.2,88.6,96.9,1.3)
 seaWall(k,11.2,112,56,112);seaWall(k,56,112,56,108.3);seaWall(k,56,108.3,36,108.3);seaWall(k,36,108.3,36,94.8)
 seaWall(k,36,94.8,12.7,94.8,1.9);seaWall(k,8.5,94.8,7.3,94.8,1.9);seaWall(k,7.3,94.8,7.3,107.5);seaWall(k,7.3,107.5,11.2,107.5);seaWall(k,11.2,107.5,11.2,112)
 seaWall(k,-45.6,97,-9.1,97);seaWall(k,-45.6,88.5,-45.6,97);seaWall(k,-9.1,88.5,-45.6,88.5,2.2);seaWall(k,-9.1,97,-9.1,96.4);seaWall(k,-9.1,93.4,-9.1,88.5,2)
 // Railings follow every drop to the water, leaving the steps open.
 const front=plaza.front+.1
 railing(k,11.5,front,55.7,front);railing(k,55.7,front,55.7,mole.back-.05);railing(k,55.7,mole.back-.05,35.9,mole.back-.05);railing(k,35.6,108.4,35.6,95.2)
 railing(k,lane.left-.05,98.2,lane.left-.05,107.1);railing(k,lane.left,107.1,11.4,107.1);railing(k,11.4,107.4,11.4,111.5);railing(k,12.9,95.1,16,95.1)
 railing(k,-45.3,west.front+.15,west.right,west.front+.15);railing(k,-45.3,88.8,-45.3,96.6)
 // Broad steps, each one stone deep, between two sloping cheek walls.
 for(let i=0;i<6;i++){
  const u=(i+.5)/6,e=eastSteps,w=westSteps,ey=(e.foot-deck)*(1-(i+1)/6),wy=(w.foot-deck)*(1-(i+1)/6)
  k.box(i%2?stone.white:stone.warm,(e.left+e.right)/2,ey-.35,e.back+(e.front-e.back)*u,e.right-e.left,.7,(e.front-e.back)/6+.02)
  k.box(i%2?stone.white:stone.warm,w.right-(w.right-w.left)*u,wy-.35,(w.back+w.front)/2,(w.right-w.left)/6+.02,.7,w.front-w.back)
 }
 for(const x of [eastSteps.left-.18,eastSteps.right+.18]){k.box(stone.white,x,-.62,(eastSteps.back+eastSteps.front)/2,.36,1.5,3);k.box(blue.roof,x,.16,(eastSteps.back+eastSteps.front)/2,.42,.1,3.05)}
 for(const z of [westSteps.back-.18,westSteps.front+.18]){k.box(stone.white,(westSteps.left+westSteps.right)/2,-.66,z,2.8,1.55,.36);k.box(blue.roof,(westSteps.left+westSteps.right)/2,.14,z,2.85,.1,.42)}
 // A wave of blue tiles runs along the paving and meets a compass rose.
 const wave=(l:number,r:number,z:number)=>{const n=Math.round((r-l)/.42);for(let i=0;i<n;i++)k.box(i%5?blue.roof:brass,l+(i+.5)*(r-l)/n,.004,z+.16*Math.sin(i*.62),.33,.02,.15,{ry:-.24*Math.cos(i*.62)})}
 wave(14,35,111.05);wave(36.4,52.6,111.05);wave(-44.6,-9.6,96.1)
 for(let i=0;i<16;i++){const a=i*Math.PI/8,l=i%2?.62:i%4?.95:1.35;k.box(i%2?brass:i%4?blue.light:blue.deep,24+Math.sin(a)*(l/2+.24),.006,109.1+Math.cos(a)*(l/2+.24),i%2?.13:.24,.024,l,{ry:a})}
 for(let i=0;i<28;i++){const a=i*Math.PI/14;k.box(i%2?stone.white:blue.roof,24+Math.sin(a)*1.95,.004,109.1+Math.cos(a)*1.95,.4,.02,.16,{ry:a})}
 for(const [x,z] of [[13.5,106.9],[21.2,111.2],[27.2,111.2],[35.2,111.1],[41,111.2],[47,111.2],[8.1,98.4],[-16.8,96.3],[-23.5,96.3],[-30,96.3],[-37.2,96.3],[-44.8,96.2]] as const)lampPost(k,glow,x,z)
 const masonry=k.bake('harbor-masonry');tileGeometry(masonry.geometry,8);parent.add(masonry)
}
