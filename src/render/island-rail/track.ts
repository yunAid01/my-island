import {rolled} from '../../world/land/chance.ts'
import * as T from 'three'
import {darkOak,iron,steel} from './parts.ts'

export type RailPoint=readonly [x:number,y:number,z:number]
import {railScale} from '../../world/island-rail/size.ts'
import {railTop} from '../../world/island-rail/seats.ts'
export {railTop}
export const gauge=.6
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.35})
paint.name='rail-bed';metal.name='rail-steel'
type Edge=readonly (readonly [x:number,y:number,color:number])[]
const bed:Edge=[[-1.62,-.34,0x9a8d78],[-1.05,.05,0xb7aa93],[-.95,.1,0xc6b9a1],[.95,.1,0xc6b9a1],[1.05,.05,0xb7aa93],[1.62,-.34,0x9a8d78]]
const railShape=(x:number):Edge=>[[-.085,.17,iron],[-.085,.195,iron],[-.026,.215,iron],[-.026,.285,iron],[-.05,.3,steel],[-.05,railTop,steel],[.05,railTop,steel],[.05,.3,steel],[.026,.285,iron],[.026,.215,iron],[.085,.195,iron],[.085,.17,iron]].map(([a,y,c])=>[a!+x,y!,c!] as const)
const heading=(p:readonly RailPoint[],i:number)=>{const a=p[Math.max(0,i-1)]!,b=p[Math.min(p.length-1,i+1)]!;return Math.atan2(b[0]-a[0],b[2]-a[2])}
// Run a cross-section along the line: soft lengthways, crisp across.
function sweep(path:readonly RailPoint[],edges:readonly Edge[],wobble=0){
 const at:number[]=[],normal:number[]=[],rgb:number[]=[],index:number[]=[],c=new T.Color()
 for(const edge of edges)for(let j=0;j<edge.length-1;j++){
  const p=edge[j]!,q=edge[j+1]!,l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l,start=at.length/3
  path.forEach(([x,y,z],i)=>{
   const a=heading(path,i),cos=Math.cos(a),sin=Math.sin(a)
   for(const [u,v,color] of [p,q]){
    const w=wobble&&Math.abs(u)>1.2?u*(1+wobble*Math.sin(x*1.7+z*2.3+u)):u
    at.push(x+w*railScale*cos,y+v*railScale,z-w*railScale*sin);normal.push(nx*cos,ny,-nx*sin);c.setHex(color)
    const tone=wobble?.95+.05*Math.sin(x*.9-z*1.3):1;rgb.push(c.r*tone,c.g*tone,c.b*tone)
   }
   if(i){const b=start+i*2;index.push(b-2,b,b-1,b,b+1,b-1)}
  })
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index)
 return g
}
// Points one step apart along the line, so sleepers never bunch in a bend.
export function paced(path:readonly RailPoint[],step:number){
 const out:{p:RailPoint,yaw:number}[]=[];let left=step/2
 for(let i=1;i<path.length;i++){
  const a=path[i-1]!,b=path[i]!,l=Math.hypot(b[0]-a[0],b[2]-a[2])
  for(;left<l;left+=step){const t=left/l;out.push({p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],yaw:Math.atan2(b[0]-a[0],b[2]-a[2])})}
  left-=l
 }
 return out
}
function sleeper(){
 // Only the faces that show: an eased plank with an iron chair under each rail.
 const s=new T.Shape();s.moveTo(-.14,0);s.lineTo(-.14,.1);s.lineTo(-.115,.125);s.lineTo(.115,.125);s.lineTo(.14,.1);s.lineTo(.14,0)
 const g=new T.ExtrudeGeometry(s,{depth:2.05,bevelEnabled:false}).translate(0,.05,-1.025).rotateY(Math.PI/2);g.deleteAttribute('uv')
 return g
}
const timber=new T.MeshStandardMaterial({roughness:.88}),chair=new T.MeshStandardMaterial({color:iron,roughness:.6})
// One stretch of line. Lay the loop in several stretches, so that the ones
// behind the camera are never drawn.
export function trackStretch(path:readonly RailPoint[],seed=1){
 const root=new T.Group();root.name='rail-stretch'
 const roll=rolled((seed*7919+17)%2147483647)
 const ground=new T.Mesh(sweep(path,[bed],.05),paint),rails=new T.Mesh(sweep(path,[railShape(-gauge),railShape(gauge)]),metal)
 ground.receiveShadow=true;rails.castShadow=true
 const ties=paced(path,.66*railScale),wood=new T.InstancedMesh(sleeper(),timber,ties.length),plates=new T.InstancedMesh(new T.BoxGeometry(.24,.03,.17),chair,ties.length*2)
 const stones=new T.InstancedMesh(new T.SphereGeometry(1,5,3),new T.MeshStandardMaterial({roughness:.95}),ties.length*2)
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),size=new T.Vector3(),spot=new T.Vector3()
 ties.forEach(({p,yaw},i)=>{
  const place=(a:number,b:number)=>{const u=a*railScale,v=b*railScale;return spot.set(p[0]+u*Math.cos(yaw)+v*Math.sin(yaw),p[1],p[2]-u*Math.sin(yaw)+v*Math.cos(yaw))}
  wood.setMatrixAt(i,m.compose(place((roll()-.5)*.07,0),q.setFromEuler(e.set(0,yaw+(roll()-.5)*.03,0)),size.setScalar(railScale)))
  wood.setColorAt(i,c.setHex(roll()<.16?0x8a6a50:darkOak).multiplyScalar(.98+.3*roll()))
  for(const s of [0,1]){
   place(s?gauge:-gauge,0).y+=.178*railScale
   plates.setMatrixAt(i*2+s,m.compose(spot,q.setFromEuler(e.set(0,yaw,0)),size.setScalar(railScale)))
   const r=(.045+.05*roll())*railScale;place((s?1:-1)*(1.05+.42*roll()),roll()*.6);spot.y+=(.05-(Math.hypot(spot.x-p[0],spot.z-p[2])/railScale-1.05)*.55)*railScale
   stones.setMatrixAt(i*2+s,m.compose(spot,q.setFromEuler(e.set(roll()*3,roll()*3,0)),size.set(r*1.3,r*.8,r)))
   stones.setColorAt(i*2+s,c.setHex([0xd6cab2,0xa79a86,0xc4b7a0][Math.floor(roll()*3)]!))
  }
 })
 wood.castShadow=wood.receiveShadow=true
 for(const mesh of [wood,plates,stones])mesh.computeBoundingSphere()
 root.add(ground,rails,wood,plates,stones)
 return root
}
