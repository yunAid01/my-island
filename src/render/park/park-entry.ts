import * as T from 'three'
import {box,group,shape,oval} from '../pets/toys.ts'
import {paint} from './island/paint.ts'
import {parkEntrySide,parkEntryPostOffsets,parkEntryBase,queueStyle,type QueueStyle} from '../../world/park/park-entry.ts'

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
const signs=new Map<string,T.CanvasTexture>()
function label(g:T.Group,text:string,ink:string,frame:string){
 if(typeof document==='undefined')return
 const key=text+ink+frame
 if(!signs.has(key)){
  const c=document.createElement('canvas');c.width=384;c.height=100
  const ctx=c.getContext('2d')!
  ctx.fillStyle='#fff4d4';ctx.fillRect(0,0,384,100)
  ctx.strokeStyle=frame;ctx.lineWidth=7;ctx.strokeRect(4,4,376,92)
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+(text.length>5?40:46)+'px Jua,sans-serif';ctx.fillText(text,192,49)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;signs.set(key,t)
 }
 const face=new T.Mesh(new T.PlaneGeometry(1.42,.37),new T.MeshBasicMaterial({map:signs.get(key)!,toneMapped:false}))
 face.position.set(.42,2.13,1.147);g.add(face)
}
const disc=new T.CylinderGeometry(1,1,1,24)
const cone=new T.ConeGeometry(1,1,12)
// Per-ride roofs sit on the shared posts and beams. Sizes stay within the
// classic tent's footprint, so nothing new reaches the walking lane.
function roof(m:T.Group,style:QueueStyle,accent:number){
 if(style==='tent'){
  for(const [i,geo] of stripeGeometry.entries()){
   shape(m,geo,i%2===0?accent:cream,0,0,0)
   box(m,i%2===0?accent:cream,-.45+i*.22,2.31,1.09,.22,.13,.055)
  }
 }else if(style==='station'){
  // Flat steel platform roof, fascia, a station clock and a departures board.
  box(m,0x6b7a86,.43,2.48,.32,2.05,.09,1.75)
  box(m,0xd04a46,.43,2.39,1.19,2.05,.12,.06)
  box(m,cream,.43,2.39,-.55,2.05,.12,.06)
  shape(m,disc,cream,-.25,2.05,1.16,.17,.04,.17).rotation.x=Math.PI/2
  box(m,ink,-.25,2.05,1.185,.02,.12,.01);box(m,ink,-.2,2.07,1.185,.09,.02,.01)
  box(m,ink,.42,1.72,.2,.9,.26,.05)
  for(let i=0;i<3;i++)box(m,0xf2c33a,.12+i*.3,1.72,.23,.2,.04,.01)
  // A platform signal mast: green means the next train is boarding.
  box(m,ink,1.25,2.7,.67,.06,.5,.06);box(m,ink,1.25,2.92,.72,.14,.14,.06);oval(m,0x3fd37a,1.25,2.92,.76,.045,.045,.02)
 }else if(style==='race'){
  // Chequered banner, start lights and a tyre stack at the post.
  for(let i=0;i<10;i++)for(let j=0;j<2;j++)box(m,(i+j)%2?0x202428:0xffffff,-.48+i*.2,2.45+j*.14,1.12,.2,.14,.04)
  box(m,0x202428,-.25,2.85,1.12,.5,.2,.1)
  for(const [k,c] of [[-1,0xe54646],[0,0xe54646],[1,0x3fd37a]] as const)oval(m,c,-.25+k*.15,2.85,1.18,.055,.055,.03)
  for(let i=0;i<3;i++)shape(m,disc,0x24272b,1.25,.12+i*.18,.7,.2,.16,.2)
 }else if(style==='rocket'){
  // A striped launch pylon with fins and a star tip, plus a small canopy.
  for(let i=0;i<5;i++)box(m,i%2?cream:0xd64343,1.25,.3+i*.5,.7,.22,.5,.22)
  shape(m,cone,0xd64343,1.25,2.85,.7,.2,.4,.2)
  oval(m,0xf6c544,1.25,3.15,.7,.11,.11,.04)
  for(const s of [-1,1])box(m,0x3a76c4,1.25+s*.2,.3,.7,.14,.5,.04)
  box(m,0x3a76c4,.43,2.46,.32,1.95,.08,1.55)
  for(let i=0;i<5;i++)oval(m,0xf6c544,-.4+i*.42,2.4,1.12,.05,.05,.03)
 }else if(style==='teacup'){
  // A round saucer canopy with scalloped rim and a teapot finial.
  shape(m,disc,0x8fd9c9,.42,2.48,.32,1.15,.08,1.15)
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;oval(m,0xf3a3c0,.42+Math.cos(a)*1.12,2.4,.32+Math.sin(a)*1.12,.16,.1,.16)}
  oval(m,cream,.42,2.68,.32,.3,.22,.3)
  box(m,cream,.75,2.7,.32,.26,.06,.06).rotation.z=.6
  oval(m,0xf3a3c0,.42,2.92,.32,.07)
 }else if(style==='cloud'){
  // A puffy cloud roof and a kite tied to the post.
  for(const [x,y,z,r] of [[-.35,2.5,.3,.42],[.2,2.62,.1,.5],[.8,2.52,.4,.44],[.3,2.5,.8,.4],[-.1,2.45,.9,.34],[1.1,2.45,.9,.3]] as const)oval(m,0xffffff,x,y,z,r,r*.7,r)
  box(m,0x7cc6ef,.42,2.36,1.12,1.9,.07,.06)
  const kite=box(m,0xf28a3c,1.4,3.05,.7,.3,.3,.03);kite.rotation.z=Math.PI/4
  box(m,ink,1.15,2.6,.7,.015,.9,.015).rotation.z=.5
 }else if(style==='haunt'){
  // A crooked gable with hanging lanterns and a bat on the ridge.
  const l=box(m,0x3b2b4d,.0,2.62,.32,1.25,.08,1.7);l.rotation.z=.42
  const r=box(m,0x3b2b4d,.95,2.62,.32,1.15,.08,1.7);r.rotation.z=-.5
  for(const x of [-.35,1.2]){box(m,ink,x,2.18,1.05,.02,.2,.02);oval(m,0xff9a3c,x,2.02,1.05,.09,.11,.09)}
  oval(m,0x1c1622,.45,3.02,.32,.08)
  for(const s of [-1,1])box(m,0x1c1622,.45+s*.16,3.04,.32,.22,.05,.08).rotation.z=s*.3
 }else{
  // depot: a red gable station roof with chimney and lamp.
  const l=box(m,0xb6443e,.05,2.62,.32,1.2,.08,1.75);l.rotation.z=.38
  const r=box(m,0xb6443e,.82,2.62,.32,1.2,.08,1.75);r.rotation.z=-.38
  box(m,cream,.43,2.4,1.17,1.95,.1,.05)
  box(m,ink,.9,3.0,.0,.16,.4,.16)
  box(m,ink,-.3,2.1,1.12,.03,.28,.03);oval(m,0xffe08a,-.3,1.92,1.12,.08)
 }
}
// A flat painted queue mat under the gate, with arrow chevrons. It stays
// east of the attendant so the open passenger lane is unchanged.
const mats:Record<QueueStyle,[number,number]>={tent:[0xe8d5ae,0xdcb15d],station:[0x8996a0,0xf2c33a],race:[0x3a3f45,0xffffff],
 rocket:[0x2f5a93,0xf6c544],teacup:[0xbfe9df,0xf3a3c0],cloud:[0xcfeaf8,0xffffff],haunt:[0x3b2b4d,0xff9a3c],depot:[0xc9a07a,0xfff3cf]}
function queueMat(m:T.Group,style:QueueStyle){
 const [base,mark]=mats[style]
 box(m,base,.45,.012,.6,.95,.02,2.1)
 for(let i=0;i<4;i++)for(const s of [-1,1]){
  const c=box(m,mark,.45+s*.13,.026,-.2+i*.52,.32,.012,.07);c.rotation.y=s*.7
 }
}
export function parkEntry(parent:T.Object3D,site:number,x:number,z:number){
 const root=group(parent,x+parkEntrySide,.045,z);root.name='park-entry-'+site
 const model=new T.Group(),accent=palettes[site%palettes.length]!,look=queueStyle(site)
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
 roof(model,look.style,accent)
 queueMat(model,look.style)
 // Roof pennant, tiny brass lamps, and relief ticket symbols.
 if(look.style==='tent'){
  box(model,wood,.95,2.84,.67,.055,.56,.055)
  box(model,accent,1.12,3.03,.67,.34,.18,.045)
 }
 for(const s of [-1,1]){
  oval(model,gold,.42+s*.72,1.89,1.14,.08,.08,.045)
  box(model,gold,.42+s*.69,2.15,1.15,.07,.19,.025)
 }
 // Merge the painted structure into one fixed mesh; only one sign texture.
 const mesh=paint(model,'park-entry-body-'+site)
 mesh.material.side=T.DoubleSide
 root.add(mesh)
 label(root,look.sign,look.style==='haunt'?'#4b2f5f':'#365052',look.style==='race'?'#202428':'#dcae57')
 return root
}
