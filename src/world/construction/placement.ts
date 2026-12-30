import {items,type ItemKind} from './catalog.ts'
export type Point={x:number,z:number}
export type Box=Point&{w:number,d:number,yaw:number}
export type Placement=Point&{id:string,kind:ItemKind,y:number,yaw:number}
export type Yard={bounds:Box,clear:readonly Box[],heightAt:(x:number,z:number)=>number|null,water:number}
const finite=(n:number)=>Number.isFinite(n)
const axes=(r:number)=>[{x:Math.cos(r),z:Math.sin(r)},{x:-Math.sin(r),z:Math.cos(r)}]
const dot=(a:Point,b:Point)=>a.x*b.x+a.z*b.z
export function corners(b:Box):Point[]{
 const [u,v]=axes(b.yaw) as [Point,Point]
 return [-1,1].flatMap(i=>[-1,1].map(j=>({x:b.x+i*b.w/2*u.x+j*b.d/2*v.x,z:b.z+i*b.w/2*u.z+j*b.d/2*v.z})))
}
const contains=(b:Box,p:Point)=>{
 const [u,v]=axes(b.yaw) as [Point,Point],d={x:p.x-b.x,z:p.z-b.z}
 return Math.abs(dot(d,u))<=b.w/2+1e-6&&Math.abs(dot(d,v))<=b.d/2+1e-6
}
export function overlaps(a:Box,b:Box):boolean {
 const ac=corners(a),bc=corners(b)
 return [...axes(a.yaw),...axes(b.yaw)].every(v=>{
  const p=ac.map(p=>dot(p,v)),q=bc.map(p=>dot(p,v))
  return Math.min(...p)<Math.max(...q)-.001&&Math.min(...q)<Math.max(...p)-.001
 })
}
const wrap=(n:number)=>((n%(Math.PI*2))+Math.PI*2)%(Math.PI*2)
export const footprint=(p:Pick<Placement,'kind'|'x'|'z'|'yaw'>):Box=>({...p,w:items[p.kind].w,d:items[p.kind].d})
export function validatePlacement(yard:Yard,placed:readonly Placement[],draft:Omit<Placement,'y'>,snap=0){
 if(!Object.hasOwn(items,draft.kind)||!draft.id||![draft.x,draft.z,draft.yaw,snap].every(finite)||snap<0)return null
 const clean={...draft,x:snap?Math.round(draft.x/snap)*snap:draft.x,z:snap?Math.round(draft.z/snap)*snap:draft.z,yaw:wrap(draft.yaw)}
 const box=footprint(clean),cs=corners(box)
 if(!cs.every(p=>contains(yard.bounds,p))||yard.clear.some(p=>overlaps(p,box)))return null
 if(placed.some(p=>p.id!==draft.id&&p.kind!=='path'&&draft.kind!=='path'&&overlaps(footprint(p),box)))return null
 const samples=[...cs,clean].map(p=>yard.heightAt(p.x,p.z))
 const land=samples.filter((n):n is number=>n!==null&&finite(n))
 if(items[draft.kind].surface==='shore'){
  if(land.length===0||land.length===samples.length||Math.max(...land)-yard.water>1)return null
  return {...clean,y:Math.max(yard.water+.25,...land)}
 }
 if(land.length!==samples.length||Math.max(...land)-Math.min(...land)>.12)return null
 return {...clean,y:Math.max(...land)}
}
export type EditState={placed:readonly Placement[],stock:Readonly<Partial<Record<ItemKind,number>>>}
export function editPlacement(state:EditState,yard:Yard,draft:Omit<Placement,'y'>,snap=0):EditState|null {
 const old=state.placed.find(p=>p.id===draft.id)
 if(old&&old.kind!==draft.kind||!old&&(state.stock[draft.kind]??0)<=0)return null
 const p=validatePlacement(yard,state.placed,draft,snap)
 if(!p)return null
 return {placed:[...state.placed.filter(o=>o.id!==p.id),p],stock:old?state.stock:{...state.stock,[p.kind]:(state.stock[p.kind]??0)-1}}
}
export function recoverPlacement(state:EditState,id:string):EditState|null {
 const old=state.placed.find(p=>p.id===id)
 if(!old)return null
 return {placed:state.placed.filter(p=>p.id!==id),stock:{...state.stock,[old.kind]:(state.stock[old.kind]??0)+1}}
}
export function fenceDraft(id:string,points:readonly Point[]):Omit<Placement,'y'>[] {
 const out:Omit<Placement,'y'>[]=[]
 for(let i=1;i<points.length;i++){
  const a=points[i-1]!,b=points[i]!,dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)
  if(!finite(length)||length<.1||length>100)return []
  const n=Math.max(1,Math.round(length)); if(Math.abs(length/n-1)>.08)return []
  for(let j=0;j<n;j++){const t=(j+.5)/n;out.push({id:id+'-'+i+'-'+j,kind:'fence',x:a.x+dx*t,z:a.z+dz*t,yaw:Math.atan2(dz,dx)})}
 }
 return out
}
