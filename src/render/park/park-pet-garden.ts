import * as T from 'three'
import {group,shape} from '../pets/toys.ts'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {paint} from './island/paint.ts'
import {petParkSite} from '../../world/park/park-pet-play.ts'

const teal=0x287c79, cream=0xfff0cf, gold=0xe5a74b, bark=0x9c653c, coral=0xef9a81
const leaf=0x629950, leafLight=0x8cc36a
const cylinder=new T.CylinderGeometry(1,1,1,12), sphere=new T.SphereGeometry(1,10,7)
const cube=new T.BoxGeometry(), bevel=new RoundedBoxGeometry(1,1,1,1,.07)
const box=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(g,bevel,c,x,y,z,w,h,d)
const timber=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(g,cube,c,x,y,z,w,h,d)
const oval=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h=w,d=w)=>shape(g,sphere,c,x,y,z,w,h,d)
const ring=new T.TorusGeometry(1,.085,6,32)
const tile=new T.CylinderGeometry(1,1,1,28)
const pole=(g:T.Group,c:number,x:number,y:number,z:number,r:number,h:number)=>shape(g,cylinder,c,x,y,z,r,h,r)
const disk=(g:T.Group,c:number,x:number,y:number,z:number,w:number,d:number,h=.025)=>shape(g,tile,c,x,y,z,w,h,d)
function ribbon(g:T.Group,c:number,points:T.Vector3[],radius=.05){
 shape(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),16,radius,6),c,0,0,0)
}
function paw(g:T.Group,c:number,x:number,y:number,z:number,k=1){
 disk(g,c,x,y,z+.06*k,.135*k,.115*k,.014)
 for(let j=-1;j<=1;j++)disk(g,c,x+j*.115*k,y,z-.115*k+(Math.abs(j)*.04*k),.06*k,.072*k,.014)
}
function flower(g:T.Group,x:number,z:number,k:number,color:number){
 pole(g,leaf,x,.12*k,z,.025*k,.23*k)
 oval(g,leafLight,x+.055*k,.11*k,z,.10*k,.026*k,.046*k).rotation.z=.4
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;shape(g,sphere,color,x+.08*k*Math.cos(a),.26*k,z+.08*k*Math.sin(a),.055*k,.035*k,.055*k)}
 shape(g,sphere,gold,x,.279*k,z,.045*k,.032*k,.045*k)
}
function shrub(g:T.Group,x:number,z:number,color:number){
 // clustered leafy silhouettes, each with its own tiny berries
 for(let i=0;i<5;i++){
  const a=i*2.4
  shape(g,sphere,i%2?leafLight:leaf,x+.13*Math.cos(a),.16+(i%3)*.055,z+.14*Math.sin(a),.17,.15,.19)
  if(i%2===0)shape(g,sphere,color,x+.13*Math.cos(a),.29+(i%3)*.055,z+.14*Math.sin(a),.035,.037,.035)
 }
}
/** Original low, curved rubber surface with a colored edging. */
export function playMat(g:T.Group,slot:number){
 const colors=[0xc7e9d3,0xf9ddad,0xded6f2,0xf6cfbe,0xffd7c8,0xc6e5ee,0xf4e2b3,0xddeaca]
 const accent=[0x599b89,0xe6a855,0x937eae,0xd78d74,0xc7877d,0x6ba8b3,0xcfad58,0x83a963]
 disk(g,accent[slot]!,0,.012,0,1.43,1.50,.045)
 disk(g,colors[slot]!,0,.035,0,1.36,1.43,.032)
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5
  disk(g,cream,Math.cos(a)*1.24,.056,Math.sin(a)*1.30,.035,.035,.010)
 }
 paw(g,accent[slot]!,-.96,.056,.72,.74)
 paw(g,accent[slot]!,1.00,.056,-.64,.56)
}
function fencePost(g:T.Group,x:number,z:number){
 timber(g,bark,x,.42,z,.13,.84,.13)
 timber(g,cream,x,.08,z,.22,.16,.22)
 timber(g,teal,x,.73,z,.17,.20,.17)
 oval(g,gold,x,.89,z,.10,.09,.10)
}
function fence(g:T.Group,a:number,b:number,depth:number,horizontal:boolean){
 const len=b-a,n=Math.ceil(len/.90)
 for(let i=0;i<=n;i++){
  const p=a+i*len/n
  fencePost(g,horizontal?p:depth,horizontal?depth:p)
 }
 for(let j=0;j<n;j++){
  const p=a+(j+.5)*len/n,w=len/n-.11
  // Scalloped low wooden slats in an open railing.
  for(const yy of [.27,.61])timber(g,cream,horizontal?p:depth,yy,horizontal?depth:p,horizontal?w:.09,.11,horizontal?.09:w)
  for(const side of [-1,1]){
   const xx=p+side*w*.24
   timber(g,side===1?0xf7ca92:0xf4e1ad,horizontal?xx:depth,.43,horizontal?depth:xx,horizontal?.09:.075,.32,horizontal?.075:.09)
  }
 }
}
function signPanel(root:T.Group){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144
 const c=canvas.getContext('2d');if(!c)return
 c.fillStyle='#367870';c.fillRect(0,0,512,144)
 c.strokeStyle='#fbe8b2';c.lineWidth=10;c.strokeRect(12,12,488,120)
 c.fillStyle='#fff0cf';c.textAlign='center';c.textBaseline='middle'
 c.font='bold 54px Jua,sans-serif';c.fillText('복슬이 놀이터',256,75)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const panel=new T.Mesh(new T.PlaneGeometry(2.48,.70),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 panel.position.set(0,2.03,-petParkSite.halfDepth+.25+.205);panel.name='pet-park-nameplate'
 root.add(panel)
 const entry=panel.clone();entry.scale.set(.70,.55,1);entry.name='pet-park-entry-sign';entry.position.set(0,.65,petParkSite.halfDepth+.10);root.add(entry)
}
function pavilion(g:T.Group,d:number){
 // A sculpted timber entrance with layered plinths and a compact curved roof.
 for(const s of [-1,1]){
  box(g,0xe6bb80,s*1.47,.13,d,.38,.26,.42)
  box(g,teal,s*1.47,.99,d,.23,1.64,.26)
  for(const y of [.37,1.56])box(g,gold,s*1.47,y,d,.29,.12,.30)
  box(g,cream,s*1.47,1.73,d,.44,.21,.43)
  const lamp=group(g,s*1.47,1.60,d+.26)
  box(lamp,bark,0,0,0,.20,.35,.19)
  box(lamp,0xffe4a1,0,.01,.105,.13,.21,.025)
  box(lamp,teal,0,.20,0,.25,.08,.24)
 }
 box(g,bark,0,2.03,d,3.16,.83,.28)
 box(g,teal,0,2.03,d+.151,2.73,.72,.07)
 for(let i=0;i<12;i++){
  const xx=-1.45+i*.263
  const yy=2.51+.22*(1-(xx/1.6)**2)
  box(g,i%2?cream:coral,xx,yy,d,.29,.12,.63).rotation.z=-xx*.15
 }
 const crest=group(g,0,2.85,d+.05)
 oval(crest,gold,0,0,0,.29,.20,.09)
 for(let i=-1;i<=1;i++)oval(crest,cream,i*.20,.24-Math.abs(i)*.065,.012,.09,.11,.08)
}
function admission(g:T.Group,d:number){
 // A low, welcoming front gate leaves the play equipment visible from above.
 for(const s of [-1,1]){
  box(g,bark,s*1.47,.10,d,.35,.20,.34)
  box(g,teal,s*1.47,.54,d,.21,.98,.23)
  box(g,cream,s*1.47,1.04,d,.33,.12,.33)
  oval(g,gold,s*1.47,1.17,d,.14,.13,.14)
 }
 box(g,bark,0,.18,d,2.70,.11,.12)
 for(let i=-5;i<=5;i++)box(g,teal,i*.22,.43,d,.085,.56,.105)
 box(g,cream,0,.70,d,2.66,.13,.14)
 box(g,bark,0,.65,d+.026,1.89,.48,.11)
 const welcome=group(g,0,.017,d-.53)
 disk(welcome,bark,0,0,0,1.04,.41,.05)
 disk(welcome,cream,0,.03,0,.95,.35,.035)
 paw(welcome,teal,0,.057,0,1.35)
}
export function petGarden(root:T.Group){
 const {halfWidth:w,halfDepth:d}=petParkSite
 const g=new T.Group()
 box(g,0x8dba70,0,-.05,0,w*2,.15,d*2)
 // The central promenade is a soft sandy serpentine mosaic instead of bare grass.
 for(let i=0;i<17;i++){
  const x=-5.95+i*.744,z=.10*Math.sin(i*.7)
  disk(g,0xd3bb88,x,.028,z,.53,.36,.025)
  disk(g,0xffe4b6,x,.046,z,.48,.31,.018)
  if(i%4===0)paw(g,0xc29869,x,.061,z,.53)
 }
 fence(g,-w,-1.65,d,true);fence(g,1.65,w,d,true)
 fence(g,-w,w,-d,true)
 for(const s of [-1,1])fence(g,-d+.18,d-.18,w*s,false)
 admission(g,d)
 pavilion(g,-d+.25)
 // Flowering raised edging and small lanterns with zero contact with play paths.
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const zz=-2.94+i*1.14,xx=s*(w-.28)
   disk(g,0xb48c5d,xx,.015,zz,.29,.37,.05)
   shrub(g,xx,zz,i%2?coral:gold)
   flower(g,xx,zz+.23,.72,i%2?cream:0xf2a5b2)
  }
  for(const i of [-1,0,1]){
   const xx=s*(2.65+i*.90)
   disk(g,0xb48c5d,xx,.02,-d+.26,.34,.23,.05)
   for(let j=-1;j<=1;j++)flower(g,xx+j*.14,-d+.27,.85, [0xf7a38b,cream,0xe0b2f5][(j+1+i+3)%3]!)
  }
  const x=s*(w-.31),z=d-.30
  pole(g,teal,x,.66,z,.065,1.27)
  box(g,0xfce0a0,x,1.29,z,.22,.22,.22)
  box(g,bark,x,1.43,z,.33,.08,.33)
  oval(g,gold,x,1.51,z,.07)
 }
 const decor=paint(g,'pet-park-garden')
 root.add(decor)
 signPanel(root)
}
export function slide(g:T.Group,slot:number){
 const c=slot<4?0x63b5a5:0xeaa08c, side=slot<4?0x2e8884:0xbe796b
 // Visible foundation, treaded steps, deck and a smooth curved chute.
 for(const s of [-1,1]){
  pole(g,side,s*.35,.34,-.13,.065,.68)
  box(g,cream,s*.35,.09,-.13,.22,.12,.33)
 }
 for(let i=0;i<5;i++){
  const y=.09+i*.145,z=-1.01+i*.19
  box(g,side,0,y*.50,z,.68,y,.175)
  box(g,cream,0,y+.024,z,.78,.048,.19)
 }
 // The peach slide is a little cat tower, the mint one is an open playground.
 if(slot>=4)for(const s of [-1,1]){
  box(g,side,s*.50,.57,-.14,.24,.84,.32)
  box(g,cream,s*.50,.99,-.14,.29,.09,.38)
  oval(g,cream,s*.50,1.14,-.14,.18,.18,.13)
  for(const ear of [-1,1])shape(g,new T.ConeGeometry(.087,.23,3),c,s*.50+ear*.091,1.32,-.14).rotation.z=-ear*.13
  oval(g,0x684b4a,s*.50-.055,1.15,-.019,.021,.032,.014)
  oval(g,0x684b4a,s*.50+.055,1.15,-.019,.021,.032,.014)
  oval(g,0xd5857c,s*.50,1.10,-.006,.027,.018,.015)
 }
 box(g,side,0,.755,-.02,.92,.15,.34)
 box(g,cream,0,.845,-.02,.90,.07,.31)
 const vertices:number[]=[],indices:number[]=[]
 for(let i=0;i<=14;i++){
  const u=i/14,z=.12+u*1.02,y=.80-.725*(.25*u+.75*Math.sin(u*Math.PI/2))
  vertices.push(-.40-.050*u,y,z,.40+.050*u,y,z)
  if(i){const n=i*2;indices.push(n-2,n,n-1,n-1,n,n+1)}
 }
 const chute=new T.BufferGeometry();chute.setAttribute('position',new T.Float32BufferAttribute(vertices,3));chute.setIndex(indices);chute.computeVertexNormals()
 shape(g,chute,c,0,0,0)
 for(const s of [-1,1]){
  ribbon(g,side,Array.from({length:7},(_,i)=>{const u=i/6;return new T.Vector3(s*(.41+.05*u),.865-.725*(.25*u+.75*Math.sin(u*Math.PI/2)),.12+u*1.02)}),.065)
  ribbon(g,side,[new T.Vector3(s*.42,.30,-1.05),new T.Vector3(s*.42,.66,-.60),new T.Vector3(s*.42,1.13,-.1),new T.Vector3(s*.43,1.05,.13)],.045)
  box(g,cream,s*.39,.13,.95,.13,.13,.35)
 }
}
export function seesawBase(g:T.Group,slot:number){
 disk(g,0xc18c5a,0,.075,0,.49,.38,.16)
 shape(g,new T.CylinderGeometry(.20,.27,.23,12),slot<4?0xe1b373:0x91b9cc,0,.24,0)
 for(const s of [-1,1]){
  pole(g,bark,s*.38,.14,0,.08,.18)
  oval(g,cream,s*.38,.24,0,.09,.04,.08)
 }
}
export function seesawDeck(g:T.Group,slot:number){
 const c=slot<4?0xc58e56:0x6eaab8
 box(g,c,0,0,0,.65,.13,2.02)
 box(g,cream,0,.073,0,.61,.035,1.92)
 for(const s of [-1,1]){
  const z=s*.76
  box(g,slot<4?0xe99e6e:0x76b7b8,0,.085,z,.71,.105,.40)
  for(const x of [-1,1])box(g,cream,x*.33,.16,z,.08,.17,.33)
  // Seat shapes differ: warm wood raft and scalloped cloud boat.
  if(slot<4){
   for(const x of [-1,1])box(g,bark,x*.30,.061,s*.65,.055,.09,.44)
   oval(g,gold,0,.05,s*.98,.16,.10,.08)
  }else{
   for(const x of [-1,0,1])oval(g,cream,x*.21,.074,s*.95,.15,.092,.11)
   oval(g,0xe8b777,0,.07,s*1.01,.065,.065,.035)
  }
 }
}
export function hoop(g:T.Group,slot:number){
 const c=slot<4?0xa18ac6:0xe2b55b
 for(const s of [-1,1]){
  box(g,cream,s*.68,.075,0,.35,.14,.44)
  pole(g,teal,s*.68,.41,0,.076,.78)
  oval(g,gold,s*.68,.76,0,.105,.09,.105)
 }
 shape(g,ring,bark,0,.80,0,.73,.73,.86)
 shape(g,ring,c,0,.80,.018,.65,.65,.97)
 if(slot<4){
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   oval(g,i%2?cream:0xf8d59a,.663*Math.cos(a),.80+.663*Math.sin(a),.066,.061,.062,.054)
  }
 }else{
  // A sunflower-shaped agility hoop with petals outside the clear jump circle.
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   oval(g,i%2?0xf8d976:0xf2c05d,.77*Math.cos(a),.80+.77*Math.sin(a),.028,.18,.10,.075).rotation.z=a
  }
 }
 oval(g,gold,0,1.58,0,.13,.10,.09)
}
export function ballTrack(g:T.Group,slot:number){
 const c=slot<4?0xe8a18d:0x80b39c
 disk(g,cream,0,.069,0,.76,.82,.02)
 const r=shape(g,new T.RingGeometry(.53,.63,40),c,0,.087,0);r.rotation.x=-Math.PI/2
 for(let i=0;i<8;i++){const a=i*Math.PI/4;disk(g,c,Math.cos(a)*.93,.070,Math.sin(a)*.93,.06,.06,.014)}
 for(const s of [-1,1]){
  const x=s*1.17,z=.10*s
  if(slot<4){
   pole(g,cream,x,.16,z,.022,.28)
   box(g,coral,x-s*.09,.30,z,.18,.14,.045)
   disk(g,c,x,.071,z,.12,.12,.035)
  }else{
   for(let j=0;j<3;j++)disk(g,0x8dbb87,x-s*j*.045,.070,z+(j-1)*.14,.13,.075,.025)
  }
 }
}
export function playBall(root:T.Group,x:number,z:number,slot:number){
 const ball=group(root,x,.26,z),c=slot<4?0xe99f70:0x8bbba3
 shape(ball,sphere,c,0,0,0,.255,.255,.255)
 for(let i=0;i<3;i++){
  const k=shape(ball,new T.TorusGeometry(.249,.014,5,26),cream,0,0,0)
  k.rotation.set(i*Math.PI/3,.36*i,.2)
 }
 return ball
}