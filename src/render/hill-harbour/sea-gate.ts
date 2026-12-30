import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {arch,brick,copper,cream,gold,navy,trim} from '../grand-station/kit.ts'
import {wallSign} from '../shops/shop-room.ts'

const half=1.2,high=2.95,spring=high-half
/** The arched opening as one sheet, its picture stretched over it once. */
function sheet(){
 const s=new T.Shape();s.moveTo(-half,0);s.lineTo(half,0);s.lineTo(half,spring);s.absarc(0,spring,half,0,Math.PI,false);s.closePath()
 const g=new T.ShapeGeometry(s,20),p=g.getAttribute('position'),uv=g.getAttribute('uv')
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+half)/(half*2),p.getY(i)/high)
 return g
}
// Out over the pier: sky, the sea and the ship that waits at its end.
function outlook(stripe:string){
 if(typeof document==='undefined')return new T.MeshBasicMaterial()
 const c=document.createElement('canvas');c.width=384;c.height=472
 const g=c.getContext('2d')!,sky=g.createLinearGradient(0,0,0,250);sky.addColorStop(0,'#7cc8e8');sky.addColorStop(1,'#e2f5f4')
 g.fillStyle=sky;g.fillRect(0,0,384,250)
 g.fillStyle='#ffffffcc';for(const [x,y,r] of [[70,92,20],[98,82,27],[128,94,19],[286,60,16],[310,52,22],[334,62,15]] as const){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 const sea=g.createLinearGradient(0,236,0,472);sea.addColorStop(0,'#58c4d2');sea.addColorStop(1,'#138aa6');g.fillStyle=sea;g.fillRect(0,236,384,236)
 g.strokeStyle='#ffffff66';g.lineWidth=3;for(let i=0;i<13;i++){const y=254+i*17,x=(i*97)%330;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+18,y-5,x+38,y);g.stroke()}
 // The ship, bow to the right.
 const box=(f:string,x:number,y:number,w:number,h:number)=>{g.fillStyle=f;g.fillRect(x,y,w,h)}
 box('#fffdf6',86,176,196,30);box('#fffdf6',112,150,140,28);box('#33475c',140,112,24,40);box(stripe,140,120,24,10);box('#33475c',190,112,24,40);box(stripe,190,120,24,10)
 for(let i=0;i<11;i++)box('#f2c86b',98+i*16,186,9,10);for(let i=0;i<8;i++)box('#7fb7cf',120+i*16,158,9,10)
 g.fillStyle='#33475c';g.beginPath();g.moveTo(66,204);g.lineTo(322,204);g.quadraticCurveTo(306,246,282,252);g.lineTo(88,252);g.quadraticCurveTo(70,236,66,204);g.fill();box('#eab54c',68,206,250,5)
 // The planks of the pier run out to her.
 g.fillStyle='#c9925c';g.beginPath();g.moveTo(24,472);g.lineTo(360,472);g.lineTo(222,250);g.lineTo(162,250);g.fill()
 g.strokeStyle='#9a6a43';g.lineWidth=3;for(let i=0;i<12;i++){const u=(i/12)**1.8,y=250+222*u;g.beginPath();g.moveTo(162-138*u,y);g.lineTo(222+138*u,y);g.stroke()}
 g.strokeStyle='#2f8f86';g.lineWidth=6;for(const [a,b] of [[162,24],[222,360]] as const){g.beginPath();g.moveTo(a,238);g.lineTo(b,360);g.stroke()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map})
}
// A gate to the pier: brick posts, a stone arch, a name board, and two glass
// doors that slide away as somebody comes near.
export function seaGate(root:T.Object3D,k:Joiner,x:number,wall:number,name:string,ink:string,stripe:string){
 const view=outlook(stripe),pane=new T.Mesh(sheet(),view);pane.position.set(x,.03,wall+.06);root.add(pane)
 k.within(x,0,wall,{},()=>{
  for(const s of [-1,1]){
   for(let j=0;j<13;j++)k.box(j%4===3?cream:[brick,0xc4614a,0xcb6650][j%3]!,s*1.52,.14+j*.255,.3,.5,.245,.62,undefined,.03)
   k.box(trim,s*1.52,.1,.34,.62,.2,.74);k.box(trim,s*1.52,3.42,.34,.62,.16,.74);k.ball(gold,s*1.52,3.68,.34,.17)
   k.box(navy,s*(half+.02),spring/2,.16,.08,spring,.1)
  }
  arch(k,cream,0,spring+.03,.2,half+.13,.27,13,brick,.34)
  k.box(0x8b4a39,0,.012,.7,3,.03,1.1);k.box(gold,0,.03,1.2,3,.02,.05)
 })
 const board=wallSign(root,name,2.62,.58,x,3.42,wall+.68,['#fff8e6',ink,ink]);board.name='gate-name'
 const back=joiner(907);back.box(trim,x,3.42,wall+.61,2.76,.7,.1);for(const s of [-1,1])back.box(navy,x+s*.9,3.12,wall+.45,.07,.2,.3);root.add(back.bake('gate-board'))
 const glass=new T.MeshStandardMaterial({color:0xbfe9ee,transparent:true,opacity:.3,roughness:.15,depthWrite:false})
 const leaves=[-1,1].map(s=>{
  const g=new T.Group(),l=joiner(911),w=half-.02
  for(const e of [-1,1])l.box(copper,e*(w/2-.05),spring/2,0,.1,spring,.07)
  for(const y of [.06,.62,spring-.05])l.box(copper,0,y,0,w,.12,.07);l.box(copper,0,.34,0,w,.46,.04);l.pole(gold,-s*(w/2-.16),1.15,.07,.025,.5)
  g.add(l.bake('gate-leaf'));const m=new T.Mesh(new T.PlaneGeometry(w-.1,spring-.7),glass);m.position.set(0,.68+(spring-.7)/2,0);g.add(m)
  g.position.set(x+s*w/2,.03,wall+.13);root.add(g);return {g,home:x+s*w/2,s}
 })
 let open=0
 return {
  tint(c:T.Color){view.color.copy(c)},
  tick(dt:number,p:{x:number,z:number}|undefined){
   const near=!!p&&Math.abs(p.x-x)<2.1&&p.z<wall+3.4
   open+=((near?1:0)-open)*Math.min(1,dt*5);for(const l of leaves){l.g.position.x=l.home+l.s*open*.86;l.g.scale.x=1-.72*open}
  }
 }
}
