import * as T from 'three'
import {runningLoop} from '../../../world/residents/club/group-run-route.ts'
import {terrainMesh} from '../../garden-terrain-sample.ts'

// The DKRC running loop, drawn as a soft lane on the lawn. Flat, so it takes
// no land from anybody and never blocks a step.
const half=.72
let known:{x:number,z:number}[]|undefined
const line=()=>known??=runningLoop()?.points.slice(0,-1)??[]
export const onParkTrack=(x:number,z:number)=>line().some((a,i,all)=>{
 const b=all[(i+1)%all.length]!,u=b.x-a.x,v=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
 return Math.hypot(x-a.x-u*t,z-a.z-v*t)<half+.35
})
export function parkTrack(sample:ReturnType<typeof terrainMesh>){
 const points:{x:number,z:number}[]=[],all=line()
 all.forEach((a,i)=>{const b=all[(i+1)%all.length]!,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.7));for(let j=0;j<n;j++)points.push({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n})})
 const across=[-1,-.86,-.8,0,.8,.86,1],position:number[]=[],color:number[]=[],index:number[]=[],ink=new T.Color(),w=across.length
 points.forEach((p,i)=>{
  const a=points[(i+points.length-1)%points.length]!,b=points[(i+1)%points.length]!,l=Math.hypot(b.x-a.x,b.z-a.z),nx=(b.z-a.z)/l,nz=-(b.x-a.x)/l
  across.forEach((s,j)=>{
   const x=p.x+nx*half*s,z=p.z+nz*half*s
   position.push(x,sample(x,z)+.012,z)
   ink.setHex(j===1||j===5?0xfff3dd:j===0||j===6?0xc98f6a:0xd99b74).multiplyScalar(.97+.05*Math.sin(i*1.9+j));color.push(ink.r,ink.g,ink.b)
   if(j){const q=i*w+j,next=((i+1)%points.length)*w+j;index.push(q-1,next-1,q,q,next-1,next)}
  })
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}))
 m.name='hill-park-track';m.receiveShadow=true
 return m
}
