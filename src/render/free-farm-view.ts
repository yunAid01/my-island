import {Group,InstancedMesh,type Object3D} from 'three'
import {bed} from './crops.ts'
import {group,box,batch} from './toys.ts'
import {ground} from '../world/journey.ts'
import {stage} from '../world/settlement.ts'
import {freeGrid,regionLimit,type FreePlot} from '../world/free-farm-save.js'
import {freeJoin} from '../world/free-farm.ts'
import type {Region} from '../world/terrain.ts'

const width=2.3,gap=freeGrid-width,half=width/2
const earth=0x8f5538,ridge=0xa96a42,edge=0xb17b4b,post=0xc5945b
const axes=[[1,0],[-1,0],[0,1],[0,-1]] as const
type Cell={p:FreePlot,y:number}

// The shared borders, tilled earth and connecting ridges form a single
// static, batched landscape. No per-frame mesh creation when crops grow.
function fieldSurface(root:Group,region:Region,seed:number,plots:readonly FreePlot[]){
 for(const child of root.children)if(child instanceof InstancedMesh)child.dispose()
 root.clear()
 const cells=new Map<string,Cell>()
 const key=(x:number,z:number)=>x+','+z
 for(const p of plots){
  const y=ground(region,seed,p.x,p.z)
  if(y!==null)cells.set(key(p.x,p.z),{p,y:y+.03})
 }
 const neighbor=(a:Cell,dx:number,dz:number)=>{
  const n=cells.get(key(a.p.x+dx*freeGrid,a.p.z+dz*freeGrid))
  return n&&freeJoin(region,seed,a.p,n.p)?n:undefined
 }
 for(const a of cells.values()){
  const {p,y}=a,{x,z}=p
  box(root,earth,x,y+.071,z,width,.142,width)
  for(const side of [-1,1]){
   box(root,ridge,x+side*.414,y+.124,z,.63,.115,2.24)
   // Light furrow flecks remain subtle when many plots are joined.
   for(let i=0;i<5;i++)box(root,0x986040,x+side*.414+.19*Math.sin(i*2.4+x),y+.182,z-.86+i*.43,.055,.014,.045)
  }
  for(const [dx,dz] of axes){
   const b=neighbor(a,dx,dz)
   if(!b){
    box(root,edge,x+dx*(half-.045),y+.15,z+dz*(half-.045),dx?.105:width,.20,dz?.105:width)
    continue
   }
   // Each shared strip is drawn exactly once in a positive direction.
   if(dx<0||dz<0)continue
   const midX=x+dx*freeGrid/2,midZ=z+dz*freeGrid/2,midY=(y+b.y)/2
   const slope=(b.y-y)/gap,len=Math.hypot(gap,b.y-y)
   const strip=box(root,earth,midX,midY+.071,midZ,dx?len:width,.142,dz?len:width)
   if(dx)strip.rotation.z=Math.atan(slope)
   else strip.rotation.x=-Math.atan(slope)
   if(dz)for(const side of [-1,1]){
    const furrow=box(root,ridge,midX+side*.414,midY+.124,midZ,.63,.115,len+.015)
    furrow.rotation.x=-Math.atan(slope)
   }
   // Edge trim continues along the outside of a joined row. A rail is
   // omitted on interior branches; no artificial divider between crops.
   for(const side of [-1,1]){
    const ux=dz*side,uz=dx*side
    if(neighbor(a,ux,uz)||neighbor(b,ux,uz))continue
    const rail=box(root,edge,midX+ux*(half-.045),midY+.15,midZ+uz*(half-.045),dx?len:.105,.20,dz?len:.105)
    if(dx)rail.rotation.z=Math.atan(slope)
    else rail.rotation.x=-Math.atan(slope)
   }
  }
  for(const dx of [-1,1])for(const dz of [-1,1]){
   if(!neighbor(a,dx,0)&&!neighbor(a,0,dz))box(root,post,x+dx*(half-.06),y+.16,z+dz*(half-.06),.13,.27,.13)
  }
  // Four mutually connected plots also meet in their little central
  // square, leaving no grass hole at the junction of a rectangular field.
  const east=neighbor(a,1,0),south=neighbor(a,0,1)
  if(east&&south){
   const diagonal=neighbor(east,0,1)
   if(diagonal&&neighbor(south,1,0)===diagonal)
    box(root,earth,x+freeGrid/2,(y+east.y+south.y+diagonal.y)/4+.071,z+freeGrid/2,gap+.015,.142,gap+.015)
  }
 }
 batch(root)
}

// Bounded reusable crop slots; the family's legacy and communal beds keep
// their original frame style. Only private field geometry is joined.
export function freeFarmView(scene:Object3D){
 const root=new Group();root.name='private-free-farms';scene.add(root)
 const surfaces=new Group();surfaces.name='private-free-farm-surfaces';scene.add(surfaces)
 const slots:{g:Group,draw:ReturnType<typeof bed>}[]=[]
 let last=''
 return (region:Region,seed:number,plots:readonly FreePlot[],now:number,t:number,visible:boolean)=>{
  root.visible=surfaces.visible=visible
  if(!visible)return
  const local=plots.filter(p=>p.region===region&&p.seed===seed).slice(0,regionLimit)
  const stamp=region+'/'+seed+'/'+local.map(p=>p.x+','+p.z).join(';')
  if(stamp!==last){fieldSurface(surfaces,region,seed,local);last=stamp}
  local.forEach((p,i)=>{
   let slot=slots[i]
   if(!slot){
    const g=group(root),frame=group(g),draw=bed(g,frame,0,0,0,false)
    slot={g,draw};slots[i]=slot
   }
   const y=ground(region,seed,p.x,p.z)
   slot.g.visible=y!==null
   if(y!==null){
    slot.g.position.set(p.x,y+.03,p.z)
    slot.draw(stage(p,now),p.crop,t)
   }
  })
  slots.slice(local.length).forEach(({g})=>g.visible=false)
 }
}
