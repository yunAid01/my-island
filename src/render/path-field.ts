import type {Walk,Field} from './stone-path.ts'

// Metres to the edge of the paving: negative on the stones, positive outside.
// Separate lanes blend over `join` metres, which rounds every inner corner.
export function pathField(walks:readonly Walk[],areas:readonly Field[]=[],join=1.2):Field{
 const lanes=walks.map(({line,half})=>line.slice(1).map(([u,v],i)=>{
  const [x,z]=line[i]!,dx=u-x,dz=v-z
  return {x,z,dx,dz,size:dx*dx+dz*dz||1,half}
 }))
 const reach=walks.map(({line,half})=>{
  const xs=line.map(p=>p[0]),zs=line.map(p=>p[1]),wide=typeof half==='number'?half:Infinity
  return {x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),wide,z1:Math.max(...zs)}
 })
 return (x,z)=>{
  let edge=1e3
  const blend=(d:number)=>{
   const h=Math.max(0,1-Math.abs(edge-d)/join)
   edge=Math.min(edge,d)-h*h*join/4
  }
  for(let i=0;i<lanes.length;i++){
   const lane=lanes[i]!,box=reach[i]!
   const lower=Math.min(1e3,Math.max(box.x0-x,x-box.x1,box.z0-z,z-box.z1)-box.wide)
   if(join>0&&Number.isFinite(lower)&&lower>edge+join)continue
   let near=1e3
   for(const s of lane){
    const t=Math.max(0,Math.min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.size)),u=s.x+t*s.dx,v=s.z+t*s.dz
    near=Math.min(near,Math.hypot(x-u,z-v)-(typeof s.half==='number'?s.half:s.half(u,v)))
   }
   blend(near)
  }
  for(const area of areas)blend(area(x,z))
  return edge
 }
}
