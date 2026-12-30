import * as T from 'three'
import {box,oval,group} from '../pets/toys.ts'
import {waterparkDeck as deck,waterparkGate as gate,waterparkCabin,waterparkSlidePoint,waterparkSlideDuration} from '../../world/waterpark/waterpark.ts'
import {aqua,cream,coral,navy,teal,wood} from './parts.ts'
export function gateSign(root:T.Group){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const c=canvas.getContext('2d');if(!c)return
 c.fillStyle='#fff3d8';c.fillRect(0,0,512,128);c.strokeStyle='#287f7d';c.lineWidth=12;c.strokeRect(5,5,502,118)
 c.fillStyle='#275f63';c.font='bold 58px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('파도 워터파크',256,66)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(2.36,.59),new T.MeshBasicMaterial({map:tex}))
 m.position.set(-10.43,deck.y+2.68,(gate.back+gate.front)/2);m.rotation.y=Math.PI/2;root.add(m)
}
export function cabin(root:T.Group){
 const g=group(root,waterparkCabin.x,deck.y,waterparkCabin.z)
 g.name='boat-club-cabin';g.rotation.y=Math.PI
 box(g,cream,0,1.05,0,2.51,2.08,2.11)
 box(g,teal,0,2.17,0,2.76,.22,2.35)
 for(let j=-3;j<=3;j++)box(g,j%2?teal:cream,j*.35,2.07,1.22,.35,.18,.46).rotation.x=.2
 for(const s of [-1,1]){
  box(g,navy,s*.59,.94,1.075,.87,1.76,.09)
  box(g,aqua,s*.59,1.24,1.135,.65,.74,.06)
  box(g,cream,s*.59,.64,1.135,.71,.35,.06)
  oval(g,wood,s*.59+.28,.92,1.19,.062)
 }
 box(g,navy,0,1.86,1.19,1.65,.25,.11)
}
export function slide(root:T.Group){
 // Steps rise towards the flume. Solid slide sides protect the whole trough.
 for(let i=0;i<8;i++){
  const u=(i+.5)/8,p=waterparkSlidePoint(u*1.6)
  box(root,cream,p.x,deck.y+(p.y-deck.y)/2,p.z,.18,p.y-deck.y,.86)
  box(root,teal,p.x,p.y-.065,p.z,.19,.13,.98)
 }
 for(const z of [106.05,107.05])for(const x of [-14.1,-13.55])box(root,navy,x,deck.y+1.32,z,.13,2.65,.13)
 const samples=28
 for(let i=0;i<samples;i++){
  const a=waterparkSlidePoint(1.6+(waterparkSlideDuration-1.6)*i/samples)
  const b=waterparkSlidePoint(1.6+(waterparkSlideDuration-1.6)*(i+1)/samples)
  const delta=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z),len=delta.length()
  if(len<.001)continue
  const dx=b.x-a.x,dz=b.z-a.z,flat=Math.hypot(dx,dz)
  const g=group(root,(a.x+b.x)/2,(a.y+b.y)/2+.012,(a.z+b.z)/2)
  // Segment coordinate: local Z along horizontal path, pitch down the incline.
  g.rotation.set(-Math.atan2(delta.y,flat),Math.atan2(dx,dz),0,'YXZ')
  box(g,coral,0,0,0,.87,.14,len+.065)
  box(g,cream,0,.085,0,.67,.035,len+.07)
  for(const s of [-1,1])box(g,coral,s*.44,.13,0,.13,.27,len+.065)
  if(i%5===0&&a.y>deck.y+.4)box(root,navy,(a.x+b.x)/2,deck.y+(a.y-deck.y)/2,(a.z+b.z)/2,.10,a.y-deck.y,.1)
 }
}
