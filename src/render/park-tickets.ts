import * as T from 'three'
import {batch,group,shape} from './toys.ts'
import {bar,gem,lathe,star,red,rose,teal,navy,sun} from './park-craft.ts'
import {cut,cream,gold} from './transport.ts'
import {animalFigure,sculptAhead,type Animal,type CrewFigure} from './animal-crew.ts'
import {courtRopes,passGuide,ticketHall,turnstile} from '../world/park-tickets.ts'

const {sin,cos,PI}=Math,wood=0x9a5f3e,oak=0xd9a066,plaster=0xfff0d4,dark=0x5b3a2e,brass=0xe8b04a
const rounded=(w:number,h:number,r:number):[number,number][]=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],k)=>
 Array.from({length:5},(_,i):[number,number]=>{const q=(k+i/4)*PI/2;return [a!*(w/2-r)+r*cos(q),b!*(h/2-r)+r*sin(q)]}))
const slab=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=.06)=>cut(g,c,rounded(w,h,r),d,.018,x,y,z)
let board:T.CanvasTexture|undefined
function lettering(){
 if(typeof document==='undefined')return
 if(!board){
  const c=document.createElement('canvas');c.width=384;c.height=128
  const g=c.getContext('2d')!
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#7c3a2b';g.font='900 82px ui-rounded,"Malgun Gothic",sans-serif';g.fillText('매표소',192,70)
  board=new T.CanvasTexture(c);board.colorSpace=T.SRGBColorSpace
 }
 return new T.Mesh(new T.PlaneGeometry(.96,.32),new T.MeshBasicMaterial({map:board,transparent:true,depthWrite:false}))
}
// A sagging rope between two brass posts: the curve a hanging line makes.
function rope(g:T.Group,a:T.Vector3,b:T.Vector3){
 const pull=2.2,n=14,points=Array.from({length:n+1},(_,i)=>{
  const k=i/n,p=a.clone().lerp(b,k);p.y-=(Math.cosh(pull/2)-Math.cosh(pull*(k-.5)))*.24;return p
 })
 shape(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,.026,7),red,0,0,0)
}
function stanchion(g:T.Group,x:number,z:number){
 const post=group(g,x,0,z)
 lathe(post,brass,[[0,.02],[.17,.02],[.175,.05],[.06,.085],[.034,.13],[.03,.66],[.052,.69],[.052,.72],[.03,.74],[.05,.78],[.045,.83],[0,.86]],14)
}
function hall(scene:T.Scene){
 const root=group(scene,ticketHall.x,0,ticketHall.z);root.name='park-ticket-hall'
 const m=group(root),{w,d}=ticketHall,front=d/2
 slab(m,0xb9a48c,0,.07,0,w+.14,.14,d+.14,.05)
 slab(m,0xd8c6a8,0,.17,0,w+.02,.08,d+.02,.03)
 // Counter wall: a teal wainscot of separate raised boards.
 for(const [z,yaw,len] of [[front-.06,0,w-.1],[-front+.06,PI,w-.1]] as const){
  bar(m,plaster,0,.5,z,len,.62,.08)
  for(let i=0;i<6;i++)slab(m,i%2?teal:0x0d7d7a,(i-2.5)*(len/6),.48,z+(yaw?-.05:.05),len/6-.018,.5,.035,.03)
 }
 for(const s of [-1,1]){
  bar(m,plaster,s*(w/2-.09),.5,0,.08,.62,d-.16)
  for(let i=0;i<5;i++)bar(m,i%2?teal:0x0d7d7a,s*(w/2-.045),.48,(i-2)*(d-.2)/5,.03,.5,(d-.2)/5-.018)
  bar(m,brass,s*(w/2-.04),.77,0,.05,.05,d-.12)
  // Side windows, with a sill and a curtain gathered to the back.
  bar(m,plaster,s*(w/2-.09),1.7,0,.08,.22,d-.16)
  bar(m,plaster,s*(w/2-.09),1.2,-d*.31,.08,.9,d*.28)
  slab(m,rose,s*(w/2-.15),1.33,-d*.1,.03,.52,.18,.012)
 }
 bar(m,plaster,0,1.2,-front+.08,w-.12,1.1,.08)
 // Shelf of ticket rolls behind the seller.
 bar(m,wood,0,1.22,-front+.2,w-.4,.035,.18)
 for(let i=0;i<5;i++)shape(m,new T.CylinderGeometry(.07,.07,.1,14),[rose,sun,teal,0xf29a5b,0x8a6ab8][i]!,(i-2)*.27,1.3,-front+.2).rotation.x=PI/2
 for(const x of [-1,1])for(const z of [-1,1]){
  const post=group(m,x*(w/2-.07),.2,z*(front-.07))
  lathe(post,wood,[[0,0],[.075,0],[.075,.1],[.055,.14],[.05,1.42],[.075,1.47],[.075,1.62],[0,1.62]],12)
 }
 // The counter: one thick plank with a rounded lip, bracketed from below.
 slab(m,oak,0,.83,front-.02,w-.02,.07,.42,.03)
 for(const s of [-1,0,1])cut(m,wood,[[0,0],[.15,0],[.13,-.06],[.05,-.12],[.02,-.22],[0,-.24]],.05,.008,s*(w/2-.25),.79,front+.0).rotation.y=-PI/2
 // On it: a till, a bell, a tray of passes.
 slab(m,0x3f7f78,-.58,.95,front-.04,.3,.18,.22,.05)
 slab(m,cream,-.58,1.08,front-.07,.22,.1,.05,.02).rotation.x=-.35
 lathe(group(m,.36,.87,front+.06),brass,[[0,.085],[.012,.085],[.014,.07],[.05,.055],[.066,.02],[.066,0],[0,0]],14)
 slab(m,wood,.67,.885,front+.02,.3,.035,.22,.02)
 for(let i=0;i<4;i++)slab(m,i%2?cream:sun,.6+i*.045,.912+i*.007,front+.02,.17,.006,.1,.012).rotation.y=.12*i-.2
 // Lintel, scalloped awning on a falling curve, and the curved tent roof.
 bar(m,wood,0,1.77,front-.05,w,.1,.1);bar(m,wood,0,1.77,-front+.05,w,.1,.1)
 for(const s of [-1,1])bar(m,wood,s*(w/2-.05),1.77,0,.1,.1,d)
 const strips=9,sw=(w+.12)/strips
 for(let i=0;i<strips;i++){
  const drop:[number,number][]=[];for(let k=0;k<=6;k++)drop.push([.42*sin(k/6*1.35),.14*cos(k/6*1.35)*1.9-.2])
  const line=[...drop,...drop.slice().reverse().map(([a,b]):[number,number]=>[a-.012,b-.022])]
  const c=i%2?cream:red,x=(i-(strips-1)/2)*sw
  const a=cut(m,c,line,sw-.004,.002,x,1.77,front);a.rotation.y=-PI/2
  shape(m,new T.CylinderGeometry(sw/2-.002,sw/2-.002,.022,14,1,false,-PI/2,PI),c,x,1.62,front+.41).rotation.x=PI/2
 }
 const roof=group(m,0,1.83,0);roof.scale.set((w+.3)/2,1,(d+.3)/2)
 const eave:[number,number][]=[[0,0],[1,0],[1.02,.03],[1,.07],[.72,.17],[.46,.36],[.27,.6],[.17,.8],[0,.82]]
 const panes=8
 for(let i=0;i<panes;i++){
  const a=i*2*PI/panes
  lathe(roof,i%2?0xfff1d8:teal,eave.map(([r,y]):[number,number]=>[r*1.12,y]),3,a,2*PI/panes)
 }
 lathe(group(m,0,2.6,0),brass,[[0,0],[.17,0],[.18,.05],[.09,.1],[.05,.2],[0,.22]],12)
 star(m,0,2.98,0,.2)
 // Hanging sign cut like a ticket, notched at both ends.
 const notch:[number,number][]=[];for(const s of [1,-1])for(let k=0;k<=6;k++){const q=PI/2-k*PI/6;notch.push([s*(.62-.08*cos(q)),s*.08*sin(q)*1])}
 const edge:[number,number][]=[[.62,.2],...notch.slice(0,7),[.62,-.2],[-.62,-.2],...notch.slice(7),[-.62,.2]]
 cut(m,brass,edge.map(([x,y]):[number,number]=>[x*1.06,y*1.14]),.05,.012,0,2.1,front+.27)
 cut(m,0xfff3cf,edge,.06,.01,0,2.1,front+.285)
 for(const s of [-1,1])bar(m,dark,s*.4,2.0,front+.12,.03,.03,.3)
 batch(m)
 const words=lettering()
 if(words){words.position.set(0,2.1,front+.335);root.add(words)}
 return root
}
function barrier(scene:T.Scene){
 const root=group(scene,turnstile.x,0,turnstile.z);root.name='park-turnstile'
 const still=group(root)
 for(const s of [-1,1]){
  const post=group(still,s*(turnstile.half+.02),0,0)
  slab(post,0xcbb594,0,.06,0,.36,.12,.36,.05)
  slab(post,teal,0,.5,0,.24,.8,.24,.05)
  slab(post,brass,0,.93,0,.3,.06,.3,.03)
  gem(post,sun,0,1.07,0,.115);star(post,0,.62,.14,.085)
 }
 // Rope lines are given in park coordinates.
 const lines=group(still,-turnstile.x,0,-turnstile.z)
 for(const [a,b] of courtRopes){
  const n=Math.max(1,Math.round(Math.hypot(b.x-a.x,b.z-a.z)/1.35))
  for(let i=0;i<=n;i++){
   const at=(k:number)=>new T.Vector3(a.x+(b.x-a.x)*k/n,.75,a.z+(b.z-a.z)*k/n)
   // The first post of the front rope is the turnstile's own pillar.
   if(!(a.x===turnstile.half&&i===0)&&!(i===0&&a.x===courtRopes[0][1].x&&a.z===courtRopes[0][1].z))stanchion(lines,at(i).x,at(i).z)
   if(i<n)rope(lines,at(i),at(i+1))
  }
 }
 batch(still)
 const leaves=[-1,1].map(s=>{
  const hinge=group(root,s*(turnstile.half-.11),0,0),leaf=group(hinge),w=turnstile.half-.14
  slab(leaf,red,-s*w/2,.58,0,w,.09,.055,.035);slab(leaf,red,-s*w/2,.28,0,w,.09,.055,.035)
  for(let i=0;i<4;i++)slab(leaf,i%2?cream:rose,-s*(.09+i*(w-.18)/3),.44,0,.085,.44,.035,.035)
  slab(leaf,brass,-s*w*.5,.43,.02,.2,.2,.04,.09);star(leaf,-s*w*.5,.43,.06,.07)
  batch(leaf);return {hinge,s}
 })
 let swing=0,speed=0
 // Sprung leaves swing away from whoever walks through and settle shut.
 return (dt:number,open:boolean,p?:{x:number,z:number})=>{
  const near=!!p&&open&&Math.abs(p.x)<1.3&&Math.abs(p.z-turnstile.z)<1.75
  const aim=near?1.45:open?.42:0,h=Math.min(dt,.05)
  speed+=((aim-swing)*46-speed*9.5)*h;swing+=speed*h
  for(const {hinge,s} of leaves)hinge.rotation.y=s*Math.max(-.12,Math.min(1.6,swing))
 }
}
type Worker={animal:Animal,anchor:T.Group,figure?:CrewFigure,scale:number}
export function parkTickets(scene:T.Scene){
 hall(scene);const swing=barrier(scene)
 const worker=(animal:Animal,name:string,x:number,y:number,z:number,scale:number):Worker=>{const anchor=group(scene,x,y,z);anchor.name=name;return {animal,anchor,scale}}
 const seller=worker('penguin','park-ticket-seller',ticketHall.x+.02,.36,ticketHall.z+.12,.6)
 const guide=worker('redpanda','park-pass-guide',passGuide.x,.04,passGuide.z,.6)
 let last=0
 return (time:number,p?:{x:number,z:number},open=false)=>{
  const dt=Math.max(0,time-last);last=time
  swing(dt,open,p)
  for(const w of [seller,guide]){
   // The figures are sculpted a piece at a time while the boat crosses.
   if(!w.figure){if(!sculptAhead(w.animal))return;w.figure=animalFigure(w.anchor,w.animal);w.figure.model.scale.setScalar(w.scale)}
   const {head,eyes,arms,model}=w.figure,dx=p?p.x-w.anchor.position.x:0,dz=p?p.z-w.anchor.position.z:1
   const near=!!p&&Math.hypot(dx,dz)<3.4,face=near?Math.atan2(dx,dz):w===guide?-.35:0
   const turn=Math.max(-.9,Math.min(.9,w===guide?0:face)),k=1-Math.exp(-dt*6)
   if(w===guide)model.rotation.y+=Math.atan2(sin(face-model.rotation.y),cos(face-model.rotation.y))*k
   head.rotation.y+=(turn*.7-head.rotation.y)*k
   head.rotation.x=.04*sin(time*1.6);head.rotation.z=.04*sin(time*.9+(w===guide?1:0))
   eyes.scale.y=(time+(w===guide?1.7:0))%4.3<.13?.1:1
   // A wave for whoever comes close, hands resting otherwise.
   const wave=near?1:0
   arms[1]!.rotation.z+=(.16+wave*(2.15+.28*sin(time*7))-arms[1]!.rotation.z)*k
   arms[0]!.rotation.x=-.12-.08*sin(time*1.6)
  }
 }
}
