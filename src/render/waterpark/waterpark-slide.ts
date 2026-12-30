import * as T from 'three'
import {box,group} from '../pets/toys.ts'
import {waterparkDeck as deck,waterparkSlidePoint,waterparkSlideDuration} from '../../world/waterpark/waterpark.ts'
const cream=0xf4e5c4,teal=0x348d8a,navy=0x315966,coral=0xe77968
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
