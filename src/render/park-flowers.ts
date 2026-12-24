import * as T from 'three'
import {batch,box,group,oval,shape} from './toys.ts'
import {flowerSite,flowerBeds} from '../world/park-zones.ts'

const stem=new T.CylinderGeometry(1,1,1,6)
const cup=new T.CylinderGeometry(1,.62,1,6,1,true)
const rows=[0xe2384c,0xffd23f,0xf06aa6,0xffffff,0xff8a3d,0x9b6ad6]
let signTexture:T.CanvasTexture|undefined
function sign(){
 if(typeof document==='undefined')return
 if(!signTexture){
  const c=document.createElement('canvas');c.width=384;c.height=110
  const g=c.getContext('2d')!
  g.fillStyle='#fff4dc';g.fillRect(0,0,384,110);g.strokeStyle='#e2384c';g.lineWidth=8;g.strokeRect(5,5,374,100)
  g.fillStyle='#7a3f8c';g.textAlign='center';g.textBaseline='middle';g.font='bold 52px sans-serif';g.fillText('꽃 축제',192,57)
  signTexture=new T.CanvasTexture(c);signTexture.colorSpace=T.SRGBColorSpace
 }
 return new T.Mesh(new T.PlaneGeometry(1.9,.55),new T.MeshBasicMaterial({map:signTexture,toneMapped:false}))
}
function tulip(g:T.Group,c:number,x:number,y:number,z:number,h:number,lean:number){
 shape(g,stem,0x3f8a3a,x,y+h/2,z,.016,h,.016).rotation.z=lean
 const head=shape(g,cup,c,x+lean*-h*.5,y+h+.06,z,.085,.15,.085)
 head.rotation.z=lean
 oval(g,0x4f9a45,x+.04,y+.1,z,.07,.11,.02).rotation.z=.4
}
// A walkable festival plaza: paving, four raised beds planted in bands of
// colour, giant tulip sculptures on pots, a pergola arch and pennant lines.
export function parkFlowers(scene:T.Scene){
 const {x,z,hx,hz}=flowerSite
 const root=group(scene,x,0,z);root.name='park-flower-festival'
 const g=group(root)
 box(g,0xeadcc0,0,-.02,0,hx*2,.04,hz*2)
 for(let i=-4;i<=4;i++)box(g,0xd9c6a2,i*1.25,.005,0,.04,.02,hz*2)
 for(const b of flowerBeds){
  const bx=b.x-x,bz=b.z-z
  box(g,0xb7a38a,bx,.16,bz,b.hx*2,.32,b.hz*2)
  box(g,0x6a4a33,bx,.31,bz,b.hx*2-.16,.04,b.hz*2-.16)
  // Bands of one colour per row, like a planted carpet.
  for(let r=0;r<6;r++)for(let k=0;k<11;k++){
   const tx=bx-b.hx+.25+k*(b.hx*2-.5)/10,tz=bz-b.hz+.22+r*(b.hz*2-.44)/5
   tulip(g,rows[(r+(bx>0?2:0))%rows.length]!,tx,.32,tz,.3+.06*((k*7+r*3)%5)/4,.08*Math.sin(k*2.1+r))
  }
 }
 // Giant tulips on yellow pots at the centre.
 for(const [sx,c] of [[-.9,0x9b6ad6],[.9,0xe2384c],[0,0xf06aa6]] as const){
  const sz=sx===0?-.9:.4
  shape(g,stem,0xffd23f,sx,.3,sz,.32,.6,.32)
  shape(g,stem,0xf2b52f,sx,.62,sz,.36,.06,.36)
  shape(g,stem,0x3f8a3a,sx,1.15,sz,.05,1.1,.05)
  for(const s of [-1,1])oval(g,0x4f9a45,sx+s*.22,1.0,sz,.24,.07,.08).rotation.z=s*.7
  shape(g,cup,c,sx,1.85,sz,.36,.62,.36)
  oval(g,c,sx,1.6,sz,.26,.18,.26)
 }
 // A pergola arch on the west side facing the park, wrapped in blossoms.
 const ax=-hx+.2
 for(const s of [-1,1]){
  box(g,0xfff4dc,ax,1.2,s*1.3,.16,2.4,.16)
  for(let i=0;i<6;i++)oval(g,rows[i%rows.length]!,ax+.1,.4+i*.36,s*1.3+.05,.1)
 }
 box(g,0xfff4dc,ax,2.45,0,.22,.14,2.9)
 for(let i=0;i<9;i++)oval(g,rows[i%rows.length]!,ax+.12,2.55,-1.2+i*.3,.12)
 // Pennant lines strung between four corner poles.
 const corners=[[-hx+.3,-hz+.3],[hx-.3,-hz+.3],[hx-.3,hz-.3],[-hx+.3,hz-.3]]
 for(const [px,pz] of corners)box(g,0xfff4dc,px!,1.4,pz!,.08,2.8,.08)
 for(let c=0;c<4;c++){
  const [ax2,az2]=corners[c]!,[bx2,bz2]=corners[(c+1)%4]!
  for(let i=1;i<10;i++){
   const t=i/10,sag=-.35*Math.sin(t*Math.PI)
   const f=box(g,rows[(i+c)%rows.length]!,ax2!+(bx2!-ax2!)*t,2.6+sag,az2!+(bz2!-az2!)*t,.3,.34,.02)
   f.rotation.y=Math.atan2(bx2!-ax2!,bz2!-az2!)+Math.PI/2
  }
 }
 batch(g)
 const label=sign()
 if(label){label.position.set(ax-.13,2.85,0);label.rotation.y=-Math.PI/2;root.add(label)}
 return root
}
