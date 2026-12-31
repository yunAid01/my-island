import * as T from 'three'
import {hall,yard,yardLevel,yardLink} from '../../world/island-bus/lines/depot.ts'
import type {Kit} from '../shops/shop-room.ts'
import {kerbs} from '../stone-path/kerbs.ts'
import {layPath,pathMaterial} from '../stone-path/stone-path.ts'
import {blue,brass,railing,seaWall,stone} from './masonry.ts'

// The stone yard where the buses turn, between the old pier and the terminal.
// It meets the lawn in the north-west and slopes a little down to the water.
const deck=-.56,right=-1.88,end=-6.95,terrace=95.78
const inside=(l:number,r:number,b:number,f:number)=>(x:number,z:number)=>Math.max(l-x,x-r,b-z,z-f)
const parts=[inside(yard.left,end,yard.back,yard.front),inside(end-1,right,yard.back,terrace),inside(yardLink.left,yardLink.right+1,yardLink.back,yardLink.front)]
const field=(x:number,z:number)=>Math.min(...parts.map(p=>p(x,z)))
export const yardUp=(x:number,z:number)=>yardLevel(x,z)-deck
export function busYardFloor(parent:T.Object3D){
 const {at,index}=layPath(field,{x0:-22.82,x1:-1.4,z0:83.8,z1:97.24},.42),g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(at.flatMap(([x,z])=>[x,yardUp(x,z)+.012,z]),3));g.setAttribute('rim',new T.Float32BufferAttribute(at.map(p=>p[2]),1))
 g.setIndex(index);g.computeVertexNormals()
 const floor=new T.Mesh(g,pathMaterial(stone.warm));floor.name='bus-yard';floor.receiveShadow=true;parent.add(floor)
}
export function busYardEdges(k:Kit){
 seaWall(k,right,yard.back,-15.6,yard.back,1.05);seaWall(k,-22.4,97,end,97);seaWall(k,end,97,end,96.2)
 // Coping follows the floor where it rises to the lawn.
 const edge=(line:readonly (readonly [number,number])[])=>{for(const {x,z,yaw,length} of kerbs([line.flatMap(([a,b],i)=>{const n=line[i+1];return n?Array.from({length:8},(_,j)=>[a+(n[0]-a)*j/8,b+(n[1]-b)*j/8] as const):[[a,b] as const]})],1.1))k.within(x,yardUp(x,z)-.06,z,{ry:-yaw},()=>k.box(stone.white,0,0,0,length-.03,.24,.4,undefined,.03))}
 edge([[-15.6,yard.back],[yard.left,yard.back],[yard.left,yardLink.back],[hall.x+hall.wide,yardLink.back]])
 railing(k,-22.4,96.75,end,96.75);railing(k,end,96.75,end,95.9)
 // The way of the buses is edged with blue tiles, dashed like a harbour chart.
 const tile=(x:number,z:number,ry:number,i:number)=>k.box(i%4?blue.roof:brass,x,yardUp(x,z)+.022,z,.44,.02,.14,{ry})
 for(let x=-19.2,i=0;x<-8.4;x+=.9,i++)tile(x,95.95,0,i)
}
