import type {Walk,Field} from '../stone-path/stone-path.ts'

// Metres to the edge of the paving: negative on the stones, positive outside.
// Separate lanes blend over `join` metres, which rounds every inner corner.
export function pathField(walks:readonly Walk[],areas:readonly Field[]=[],join=1.2):Field{
 const lanes=walks.map(({line,half,most=typeof half==='number'?half:Infinity})=>line.slice(1).map(([u,v],i)=>{
  const [x,z]=line[i]!,dx=u-x,dz=v-z
  return {x,z,dx,dz,size:dx*dx+dz*dz||1,half,most,x0:Math.min(x,u),x1:Math.max(x,u),z0:Math.min(z,v),z1:Math.max(z,v)}
 }))
 const reach=walks.map(({line,half,most=Infinity})=>{
  const xs=line.map(p=>p[0]),zs=line.map(p=>p[1]),wide=typeof half==='number'?half:most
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
    // This leg is farther off than the nearest one so far, whatever its bend.
    if(Math.max(s.x0-x,x-s.x1,s.z0-z,z-s.z1)-s.most>=near)continue
    const t=Math.max(0,Math.min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.size)),u=s.x+t*s.dx,v=s.z+t*s.dz
    near=Math.min(near,Math.sqrt((x-u)*(x-u)+(z-v)*(z-v))-(typeof s.half==='number'?s.half:s.half(u,v)))
   }
   blend(near)
  }
  for(const area of areas)blend(area(x,z))
  return edge
 }
}
