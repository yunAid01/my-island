import {BoxGeometry,InstancedMesh,type Group} from 'three'
import {furrow} from './farm-surfaces.ts'
import {batch,box,shape} from '../toys.ts'

// One continuous bed for neighbouring plots: tilled earth, banked rows that run
// on into the next plot, an oak edge only along the outside and corner posts.
// The first village fields, the south meadow and private land all use it.
const earth=0x8f5538,ridge=0xa96a42,edge=0xb17b4b,post=0xc5945b,peg=0xe9c58c
const axes=[[1,0],[-1,0],[0,1],[0,-1]] as const
export type FieldCell={x:number,z:number,y:number,tag?:number}
export type FieldGrid={pitchX:number,pitchZ:number,width:number,depth:number,join?:(a:FieldCell,b:FieldCell)=>boolean}
export const plotSize=2.3
// Square-cut slabs butt together without the rounded seams of the toy box.
const slab=new BoxGeometry()
const till=(root:Group,x:number,y:number,z:number,w:number,d:number)=>shape(root,slab,earth,x,y,z,w,.142,d)
// Turned soil sits on the same banks in a deeper, freshly dug colour.
export function dugRows(root:Group,x=0,y=0,z=0){
 for(const side of [-1,1])furrow(root,0x744028,x+side*.414,y+.13,z,.8,.136,2.25)
}
export function joinedField(root:Group,cells:readonly FieldCell[],{pitchX,pitchZ,width,depth,join=()=>true}:FieldGrid){
 for(const child of root.children)if(child instanceof InstancedMesh)child.dispose()
 root.clear()
 const key=(x:number,z:number)=>Math.round(x*10)+','+Math.round(z*10)
 const known=new Map(cells.map(c=>[key(c.x,c.z),c]))
 const neighbor=(a:FieldCell,dx:number,dz:number)=>{
  const n=known.get(key(a.x+dx*pitchX,a.z+dz*pitchZ))
  return n&&join(a,n)?n:undefined
 }
 const halfX=width/2,halfZ=depth/2
 for(const a of known.values()){
  const {x,y,z}=a
  till(root,x,y+.071,z,width,depth)
  for(const side of [-1,1])furrow(root,ridge,x+side*.414,y+.124,z,.77,.115,depth-.06)
  for(const [dx,dz] of axes){
   const b=neighbor(a,dx,dz),span=dx?depth:width
   if(!b){
    box(root,edge,x+dx*(halfX-.045),y+.15,z+dz*(halfZ-.045),dx?.105:span,.20,dz?.105:span)
    continue
   }
   // Each shared strip is drawn exactly once in a positive direction.
   if(dx<0||dz<0)continue
   const gap=dx?pitchX-width:pitchZ-depth
   const midX=(x+b.x)/2,midZ=(z+b.z)/2,midY=(y+b.y)/2
   const slope=(b.y-y)/gap,len=Math.hypot(gap,b.y-y)
   const strip=till(root,midX,midY+.071,midZ,dx?len:width,dz?len:depth)
   if(dx)strip.rotation.z=Math.atan(slope)
   else strip.rotation.x=-Math.atan(slope)
   if(dz)for(const side of [-1,1]){
    const bank=furrow(root,ridge,midX+side*.414,midY+.124,midZ,.77,.115,len+.015,false)
    bank.rotation.x=-Math.atan(slope)
   }
   // A resting row fills the space between two plots, so the furrows keep an
   // even rhythm across the whole field instead of leaving bare slabs.
   if(dx){
    const rest=furrow(root,ridge,midX,midY+.118,midZ,.72,.1,depth-.06,false)
    rest.rotation.z=Math.atan(slope)
   }
   // Edge trim continues along the outside of a joined row. A rail is
   // omitted on interior branches; no artificial divider between crops.
   for(const side of [-1,1]){
    const ux=dz*side,uz=dx*side
    if(neighbor(a,ux,uz)||neighbor(b,ux,uz))continue
    const rail=box(root,edge,midX+ux*(halfX-.045),midY+.15,midZ+uz*(halfZ-.045),dx?len+.05:.105,.20,dz?len+.05:.105)
    if(dx)rail.rotation.z=Math.atan(slope)
    else rail.rotation.x=-Math.atan(slope)
   }
  }
  for(const dx of [-1,1])for(const dz of [-1,1]){
   if(!neighbor(a,dx,0)&&!neighbor(a,0,dz))box(root,post,x+dx*(halfX-.06),y+.16,z+dz*(halfZ-.06),.13,.27,.13)
  }
  // Four mutually connected plots also meet in their little central
  // square, leaving no grass hole at the junction of a rectangular field.
  const east=neighbor(a,1,0),south=neighbor(a,0,1)
  if(east&&south){
   const diagonal=neighbor(east,0,1)
   if(diagonal&&neighbor(south,1,0)===diagonal){
    furrow(root,ridge,x+pitchX/2,(y+east.y+south.y+diagonal.y)/4+.118,z+pitchZ/2,.72,.1,pitchZ-depth+.06,false)
    till(root,x+pitchX/2,(y+east.y+south.y+diagonal.y)/4+.071,z+pitchZ/2,pitchX-width+.015,pitchZ-depth+.015)
   }
  }
  // Numbered plots keep their notches, now on a low peg at the front of the row.
  if(a.tag!==undefined){
   const n=a.tag+1,w=.16+.105*(n-1)
   box(root,peg,x,y+.22,z+halfZ-.03,w+.1,.13,.06)
   for(let j=0;j<n;j++)box(root,0x73422e,x+(j-(n-1)/2)*.105,y+.22,z+halfZ+.006,.045,.07,.016)
  }
 }
 batch(root)
}
