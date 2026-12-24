import * as T from 'three'
import {batch,box,group,oval} from './toys.ts'
import {ticketBooths,ticketGuide} from '../world/park-tickets.ts'

const wall=0xfff1d2,trim=0xd9a54f,roof=0xd6584e,stripe=0xfff6e2,glass=0x9fd3dc,ink=0x3b4b52,wood=0x7a4c35
let signTexture:T.CanvasTexture|undefined
function sign(){
 if(typeof document==='undefined')return
 if(!signTexture){
  const c=document.createElement('canvas');c.width=320;c.height=96
  const g=c.getContext('2d')!
  g.fillStyle='#2f7d6d';g.fillRect(0,0,320,96)
  g.strokeStyle='#ffd45e';g.lineWidth=8;g.strokeRect(5,5,310,86)
  g.fillStyle='#fff6dc';g.textAlign='center';g.textBaseline='middle';g.font='bold 50px sans-serif';g.fillText('매표소',160,50)
  signTexture=new T.CanvasTexture(c);signTexture.colorSpace=T.SRGBColorSpace
 }
 return new T.Mesh(new T.PlaneGeometry(1.25,.375),new T.MeshBasicMaterial({map:signTexture,toneMapped:false}))
}
// A ticket kiosk: plinth, panelled walls, a glazed counter window with a
// speaking grille and ticket tray, a striped awning and a peaked roof.
function booth(scene:T.Scene,x:number,z:number,yaw:number){
 const root=group(scene,x,0,z);root.rotation.y=yaw;root.name='park-ticket-booth'
 const m=group(root)
 box(m,ink,0,.08,0,1.9,.16,1.7)
 box(m,wall,0,1.15,0,1.7,2.0,1.5)
 for(const s of [-1,1])box(m,trim,s*.86,1.15,.76,.08,2.0,.08)
 box(m,trim,0,.62,.77,1.72,.08,.06)
 box(m,glass,0,1.42,.765,1.1,.78,.03)
 box(m,trim,0,1.42,.79,.06,.78,.03)
 box(m,trim,0,1.03,.86,1.3,.07,.26)
 box(m,ink,0,1.06,.95,.38,.03,.12)
 oval(m,ink,0,1.2,.79,.09,.09,.02)
 box(m,trim,0,2.17,0,1.86,.1,1.66)
 for(let i=0;i<7;i++)box(m,i%2?stripe:roof,-.75+i*.25,1.96,.96,.25,.06,.42).rotation.x=.45
 box(m,roof,0,2.42,0,1.6,.42,1.4)
 box(m,roof,0,2.73,0,1.0,.2,.9)
 box(m,trim,0,2.9,0,.1,.24,.1)
 box(m,0xffd45e,.17,2.98,0,.3,.17,.03)
 // Queue posts with sagging ropes in front of the window.
 for(const s of [-1,1]){
  box(m,trim,s*.75,.48,1.2,.07,.95,.07)
  box(m,0xffd45e,s*.75,.97,1.2,.13,.06,.13)
  box(m,ink,s*.75,.03,1.2,.26,.05,.26)
 }
 box(m,roof,0,.82,1.2,1.45,.045,.045)
 batch(m)
 const label=sign()
 if(label){label.position.set(0,2.42,.705);root.add(label)}
}
function guide(scene:T.Scene){
 const root=group(scene,ticketGuide.x,.04,ticketGuide.z)
 root.name='park-attendant-ticket'
 const body=group(root)
 oval(body,0x4a3326,0,1.44,-.035,.405,.405,.365)
 oval(body,0xffd6af,0,1.39,.07,.386,.37,.319)
 for(const s of [-1,1])oval(body,0xffd6af,s*.365,1.37,.04,.075,.10,.068)
 box(body,0xd6584e,0,.76,0,.59,.67,.38)
 box(body,0xfff3cf,0,.98,.2,.24,.24,.04)
 box(body,0xffd45e,0,.51,.21,.58,.072,.035)
 for(const s of [-1,1]){
  box(body,0x3b4b52,s*.16,.26,0,.22,.43,.25)
  oval(body,0x2e3a3f,s*.16,.12,.084,.13,.12,.19)
  box(body,0xd6584e,s*.36,.91,.02,.18,.28,.22)
  oval(body,0xffd6af,s*.37,.71,.08,.095,.13,.10)
  oval(body,0x453636,s*.13,1.43,.363,.038,.058,.018)
  oval(body,0xffffff,s*.13-.01,1.45,.377,.011,.016,.009)
  oval(body,0xe7a38d,s*.22,1.31,.335,.068,.036,.014)
 }
 oval(body,0x81472d,0,1.27,.367,.07,.024,.012)
 // A boater hat and a fan of tickets in the raised hand.
 oval(body,0xf3d27a,0,1.7,0,.5,.05,.44)
 oval(body,0xf3d27a,0,1.8,0,.32,.16,.3)
 box(body,0xd6584e,0,1.73,0,.66,.05,.6)
 const hand=group(body,.42,.88,.18)
 for(let i=0;i<3;i++)box(hand,[0xffd45e,0x8fd3c4,0xf2a0b0][i]!,0,.1+i*.015,0,.2,.12,.012).rotation.z=-.3+i*.25
 batch(body)
 return {root,body}
}
export function parkTickets(scene:T.Scene){
 for(const b of ticketBooths)booth(scene,b.x,b.z,b.yaw)
 const {root,body}=guide(scene)
 return (time:number,p?:{x:number,z:number})=>{
  const near=p&&Math.hypot(p.x-root.position.x,p.z-root.position.z)<4
  root.rotation.y=near?Math.atan2(p!.x-root.position.x,p!.z-root.position.z):0
  body.rotation.z=near?.04*Math.sin(time*5):.012*Math.sin(time*1.3)
 }
}
