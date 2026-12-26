import * as T from 'three'
import {railAt} from '../../world/island-rail/line.ts'
import {railScale as k1} from '../../world/island-rail/size.ts'
import {railLevel} from '../../world/home.ts'
import {carAt,railTop} from '../../world/island-rail/seats.ts'
import {coachOffsets} from '../../world/island-rail/timetable.ts'
import {inTunnel} from '../../world/island-rail/grade.ts'
import {panes,railJoiner,turned} from '../island-rail/parts.ts'

// The first coach is wholly under the hill, when the engine is at `distance`.
export const coachInside=(distance:number)=>[-4,4].every(e=>inTunnel(carAt(distance+coachOffsets[1]+e).z))
// The inside of the cliff, only drawn while someone rides through it: a brick
// barrel with stone ribs, and a lamp on alternate sides.
export function tunnelTube(from:number,to:number){
 const root=new T.Group(),k=railJoiner(371),glow=panes(),at:number[]=[],rgb:number[]=[],index:number[]=[],c=new T.Color();root.name='tunnel-inside'
 const ring=16,steps=Math.ceil((to-from)/1.2),tones=[0x8c5a48,0x7d4e40,0x986553]
 const point=(d:number,a:number,r:number)=>{const p=railAt(d),x=Math.cos(a)*r*k1,y=k1*(r>4?Math.max(-.6,Math.sin(a)*r):Math.max(-.35,Math.sin(a)*r+1.95));return [p.x+x*Math.cos(p.yaw),railLevel(d)+y,p.z-x*Math.sin(p.yaw)] as const}
 for(let i=0;i<=steps;i++)for(let j=0;j<=ring;j++){
  const d=from+(to-from)*i/steps;at.push(...point(d,-.95+j/ring*(Math.PI+1.9),2.35))
  c.setHex(tones[(i+j*2)%3]!);rgb.push(c.r,c.g,c.b)
  if(i&&j){const a=i*(ring+1)+j;index.push(a-ring-2,a-1,a-ring-1,a-1,a,a-ring-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeVertexNormals()
 root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,emissive:0x3a2018,emissiveIntensity:.55})))
 // Dark earth behind the bricks, for a tall screen that looks over them.
 const earth=g.clone(),far=earth.getAttribute('position')
 for(let i=0,v=0;i<=steps;i++)for(let j=0;j<=ring;j++)far.setXYZ(v++,...point(from+(to-from)*i/steps,(j/ring*2-.5)*Math.PI,9))
 const behind=new T.Mesh(earth,new T.MeshBasicMaterial({color:0x3a261f}));behind.name='tunnel-earth';root.add(behind)
 for(let d=from+3,i=0;d<to-2;d+=6,i++){
  const p=railAt(d),s=i%2?1:-1
  k.within(p.x,railLevel(d),p.z,{ry:p.yaw},()=>{
   for(let j=0;j<=10;j++){const a=-.5+j/10*(Math.PI+1);k.box(j%2?0xb9ad9c:0xcfc3b1,Math.cos(a)*2.27*k1,(1.95+Math.sin(a)*2.27)*k1,3,.24,.72*k1,.42,{rz:a},.05)}
   k.tube(0x3d4247,.03,[[s*2.2*k1,2.9*k1,0],[s*1.9*k1,3.05*k1,0],[s*1.72*k1,2.72*k1+.2,0]],5);turned(k,0x3d4247,s*1.72*k1,2.72*k1,0,[[.17,0],[.1,.12],[.03,.2]],12)
  })
  const [x,,z]=[p.x+s*1.72*k1*Math.cos(p.yaw),0,p.z-s*1.72*k1*Math.sin(p.yaw)];glow.add(new T.SphereGeometry(.13,12,8),x,railLevel(d)+2.72*k1-.08,z)
 }
 root.add(k.bake('tunnel-ribs'));glow.light(root);root.visible=false
 root.userData.floor=railTop
 return root
}
