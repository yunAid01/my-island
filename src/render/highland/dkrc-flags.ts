import * as T from 'three'
import {highlandLevel,northGuardConnectorPaths} from '../../world/homestead/highland.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {coastBed} from './shore-stairs-rocks.ts'
import {dkrcFlagWidth,dkrcFlagHeight,dkrcFreeClothMaterial,freeFlagPoint,homeFlagTime} from './dkrc-free-cloth.ts'
export {dkrcFlagWidth,dkrcFlagHeight} from './dkrc-free-cloth.ts'
const brass=0xc49a62,navy=0x33475c,cols=20,rows=14
export const dkrcFlagTop=highlandLevel+5.85
// Use existing outward crest posts so both flags can fly in the same
// breeze without draping over the passage. The stone bases already exist.
export const dkrcFlagPoles=northGuardConnectorPaths.map((path,i)=>{
 const [x,z]=path[4]!,side=i?1:-1
 return {x,z,side}
})
export function dkrcFlags(parent:T.Object3D,k:Joiner){
 for(const {x,z} of dkrcFlagPoles){
  const base=coastBed(x,z)+1.03,head=dkrcFlagTop+.24
  k.pole(navy,x,(base+head)/2,z,.085,head-base)
  k.pole(brass,x,base+.16,z,.115,.32);k.pole(brass,x,head-.15,z,.105,.18)
  k.ball(brass,x,head+.07,z,.13)
  // Only the vertical mast supports the fabric: four brass clips on hoist.
  for(const v of [0,.33,.67,1])k.pole(brass,x,dkrcFlagTop-v*dkrcFlagHeight,z,.12,.09)
 }
 const each=(cols+1)*(rows+1),count=each*dkrcFlagPoles.length
 const at=new Float32Array(count*3),normals=new Float32Array(count*3),uv=new Float32Array(count*2),faces:number[]=[]
 for(let f=0;f<dkrcFlagPoles.length;f++)for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
  const n=f*each+r*(cols+1)+c
  uv[n*2]=c/cols;uv[n*2+1]=1-r/rows
  if(r&&c){const a=n-cols-2,b=a+1,d=n-1;faces.push(a,d,b,b,d,n)}
 }
 const g=new T.BufferGeometry(),position=new T.BufferAttribute(at,3);position.setUsage(T.DynamicDrawUsage)
 const normal=new T.BufferAttribute(normals,3);normal.setUsage(T.DynamicDrawUsage)
 g.setAttribute('normal',normal);g.setAttribute('position',position);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(faces)
 let last=-Infinity
 const update=(t:number)=>{
  if(Math.abs(t-last)<1/30)return
  last=t
  for(let f=0;f<dkrcFlagPoles.length;f++){
   const {x,z}=dkrcFlagPoles[f]!
   for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
    const n=f*each+r*(cols+1)+c
    freeFlagPoint(at,n*3,x,z,dkrcFlagTop,c/cols,1-r/rows,t)
   }
   // Finite-difference cloth normals update in place: no per-frame
   // geometry, temporary vectors or arrays, and light follows the creases.
   for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
    const n=f*each+r*(cols+1)+c,i=n*3,l=(n-(c?1:0))*3,q=(n+(c<cols?1:0))*3
    const up=(n-(r?cols+1:0))*3,down=(n+(r<rows?cols+1:0))*3
    const ax=at[q]!-at[l]!,ay=at[q+1]!-at[l+1]!,az=at[q+2]!-at[l+2]!
    const bx=at[up]!-at[down]!,by=at[up+1]!-at[down+1]!,bz=at[up+2]!-at[down+2]!
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,scale=1/(Math.hypot(nx,ny,nz)||1)
    normals[i]=nx*scale;normals[i+1]=ny*scale;normals[i+2]=nz*scale
   }
  }
  position.needsUpdate=normal.needsUpdate=true
 }
 update(homeFlagTime())
 g.computeBoundingSphere();g.boundingSphere!.radius+=1
 const mesh=new T.Mesh(g,dkrcFreeClothMaterial());mesh.name='dkrc-hill-flags';mesh.receiveShadow=true
 const reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 mesh.onBeforeRender=()=>update(homeFlagTime()*(reduced?.25:1))
 parent.add(mesh);return mesh
}
