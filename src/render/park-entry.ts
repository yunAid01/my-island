import * as T from 'three'
import {box,group,shape,oval} from './toys.ts'
import {paint} from './park-island.ts'
import {parkEntrySide,parkEntryPostOffsets,parkEntryBase} from '../world/park-entry.ts'

const cream=0xffedc6,gold=0xdcb15d,wood=0x704335,ink=0x354451
const palettes=[0x2e9f92,0xd26755,0xc89b40,0x8774ba,0x3795b2]
const strip=(x0:number,x1:number)=>{
 const pos:number[]=[],idx:number[]=[]
 // A curved canvas, raised in the middle, sewn into alternating stripes.
 for(let j=0;j<=8;j++){
  const t=j/8,z=-.45+t*1.54,y=2.36+.34*Math.sin(t*Math.PI)
  pos.push(x0,y,z,x1,y,z)
  if(j<8){const i=j*2;idx.push(i,i+2,i+1,i+1,i+2,i+3)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
const stripeGeometry=Array.from({length:9},(_,i)=>strip(-.56+i*.22,-.56+(i+1)*.22))
let signTexture:T.CanvasTexture|undefined
function label(g:T.Group){
 if(typeof document==='undefined')return
 if(!signTexture){
  const c=document.createElement('canvas');c.width=384;c.height=100
  const ctx=c.getContext('2d')!
  ctx.fillStyle='#fff4d4';ctx.fillRect(0,0,384,100)
  ctx.strokeStyle='#dcae57';ctx.lineWidth=7;ctx.strokeRect(4,4,376,92)
  ctx.fillStyle='#365052';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 46px sans-serif';ctx.fillText('입장 안내',192,49)
  signTexture=new T.CanvasTexture(c);signTexture.colorSpace=T.SRGBColorSpace
 }
 const face=new T.Mesh(new T.PlaneGeometry(1.42,.37),new T.MeshBasicMaterial({map:signTexture,toneMapped:false}))
 face.position.set(.42,2.13,1.147);g.add(face)
}
export function parkEntry(parent:T.Object3D,site:number,x:number,z:number){
 const root=group(parent,x+parkEntrySide,.045,z);root.name='park-entry-'+site
 const model=new T.Group(),accent=palettes[site%palettes.length]!
 for(const p of parkEntryPostOffsets){
  // Timber-painted uprights, metal bases and brass capital details.
  box(model,wood,p.x,1.15,p.z,.17,2.3,.17)
  box(model,ink,p.x,.09,p.z,parkEntryBase,.18,parkEntryBase)
  box(model,gold,p.x,.25,p.z,.21,.08,.21)
  box(model,cream,p.x,2.22,p.z,.24,.13,.24)
  box(model,wood,.44,2.28,p.z,1.22,.12,.15)
 }
 box(model,wood,.95,2.27,.70,.13,.13,1.32)
 box(model,cream,.42,2.13,1.10,1.53,.47,.08)
 box(model,accent,.42,2.37,1.10,1.63,.06,.12)
 box(model,accent,.42,1.89,1.10,1.63,.06,.12)
 for(const [i,geo] of stripeGeometry.entries()){
  shape(model,geo,i%2===0?accent:cream,0,0,0)
  box(model,i%2===0?accent:cream,-.45+i*.22,2.31,1.09,.22,.13,.055)
 }
 // Roof pennant, tiny brass lamps, and relief ticket symbols.
 box(model,wood,.95,2.84,.67,.055,.56,.055)
 box(model,accent,1.12,3.03,.67,.34,.18,.045)
 for(const s of [-1,1]){
  oval(model,gold,.42+s*.72,1.89,1.14,.08,.08,.045)
  box(model,gold,.42+s*.69,2.15,1.15,.07,.19,.025)
 }
 // Merge the painted structure into one fixed mesh; only one sign texture.
 const mesh=paint(model,'park-entry-body-'+site)
 mesh.material.side=T.DoubleSide
 root.add(mesh)
 label(root)
 return root
}
