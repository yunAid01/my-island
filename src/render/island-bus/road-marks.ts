import * as T from 'three'
import type {Place} from '../../world/island-bus/lane.ts'
import {bayPlace,busOn,courseBy} from '../../world/island-bus/lines/course.ts'
import {lines,routes} from '../../world/island-bus/lines/plan.ts'
import {districtLane} from '../../world/harbor/harbor-district.ts'
import {nearLongLane} from '../../world/homestead/long-shore.ts'
import {roadDeck} from '../../world/homestead/roads.ts'
import {walkingGround} from '../../world/travel/journey.ts'

const wide=1.75,long=4.3
const paved=(x:number,z:number)=>roadDeck(x,z)!==undefined||districtLane(x,z,1.15)||nearLongLane(x,z,-.1)
/** Moved towards the middle of the road until all of it lies on the paving. */
function onPaving(p:Place):Place{
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw);let best=p,most=-1
 for(const left of [0,.15,.3,.45,.6,.75,.9]){
  const q={...p,x:p.x+left*c,z:p.z-left*s},on=[-1,0,1].flatMap(u=>[-1,-.5,0,.5,1].map(v=>paved(q.x+u*wide/2*c+v*long/2*s,q.z-u*wide/2*s+v*long/2*c))).filter(Boolean).length
  if(on>most){most=on;best=q}
 }
 return best
}
/** Where a bus halts there is a painted box on the road, once for every stop; so it is in every bay. */
export function markPlaces():Place[]{
 const seen=new Set<string>(),all:Place[]=[]
 routes.forEach((_,i)=>{const c=courseBy(i*2);for(const h of c.halts)if(h.id!=='terminal'&&!seen.has(h.id)){seen.add(h.id);all.push(onPaving(busOn(c,h.d)))}})
 return [...all,...lines.map((_,k)=>bayPlace(k))]
}
function paint(){
 const c=document.createElement('canvas');c.width=256;c.height=580
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const draw=()=>{
  const p=c.getContext('2d')!;p.clearRect(0,0,256,580);p.strokeStyle='#ffc21f';p.lineWidth=20;p.beginPath();p.roundRect(14,14,228,552,30);p.stroke()
  p.fillStyle='#fffaf0';p.textAlign='center';p.textBaseline='middle';p.font='150px Jua,sans-serif'
  p.save();p.translate(128,215);p.scale(1,1.15);p.fillText('버',0,0);p.restore();p.save();p.translate(128,390);p.scale(1,1.15);p.fillText('스',0,0);p.restore();map.needsUpdate=true
 }
 draw();if(!document.fonts.check('150px Jua','버스'))void document.fonts.load('150px Jua','버스').then(draw,()=>{})
 return map
}
/** All of them in one mesh that follows the ground. */
export function busMarks(){
 const rows=10,at:number[]=[],uv:number[]=[],index:number[]=[],up:number[]=[]
 for(const p of markPlaces()){
  const first=at.length/3,s=Math.sin(p.yaw),c=Math.cos(p.yaw)
  for(let j=0;j<=rows;j++)for(const u of [-1,0,1]){
   const v=j/rows-.5,x=p.x+u*wide/2*c+v*long*s,z=p.z-u*wide/2*s+v*long*c
   at.push(x,(roadDeck(x,z)??walkingGround('home',0,x,z)??p.y)+.045,z);uv.push(.5-u/2,j/rows);up.push(0,1,0)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<2;i++){const a=first+j*3+i;index.push(a,a+3,a+1,a+1,a+3,a+4)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setIndex(index)
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map:paint(),transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.name='bus-marks';return m
}
