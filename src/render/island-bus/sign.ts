import * as T from 'three'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {disc,railJoiner,turned} from '../island-rail/parts.ts'

// Lettering in the island's own hand, drawn once for each text.
const drawn=new Map<string,T.MeshStandardMaterial>()
function paper(text:string,wide:number,back:string,ink:string){
 const key=[text,wide,back,ink].join()
 let m=drawn.get(key)
 if(!m){
  const c=document.createElement('canvas');c.height=96;c.width=Math.round(96*wide)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const draw=()=>{
   const p=c.getContext('2d')!;p.fillStyle=back;p.fillRect(0,0,c.width,c.height)
   p.fillStyle=ink;p.textAlign='center';p.textBaseline='middle';p.font='64px Jua,sans-serif';p.fillText(text,c.width/2,51,c.width-22);map.needsUpdate=true
  }
  draw();if(!document.fonts.check('64px Jua',text))void document.fonts.load('64px Jua',text).then(draw,()=>{})
  drawn.set(key,m=new T.MeshStandardMaterial({map,roughness:.8,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.18}))
 }
 return m
}
export function signFace(text:string,w:number,h:number,back='#fff6df',ink='#6b4a3a'){
 return new T.Mesh(new T.PlaneGeometry(w,h),paper(text,w/h,back,ink))
}
/** A name with the numbers of the buses below it, each on the colour of its line. */
export function stopFace(name:string,numbers:readonly number[],w:number,h:number){
 const c=document.createElement('canvas'),k=300;c.width=Math.round(k*w);c.height=Math.round(k*h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const draw=()=>{
  const p=c.getContext('2d')!;p.fillStyle='#fff6df';p.fillRect(0,0,c.width,c.height)
  p.textAlign='center';p.textBaseline='middle';p.fillStyle='#6b4a3a';p.font='62px Jua,sans-serif';p.fillText(name,c.width/2,48,c.width-20)
  p.font='46px Jua,sans-serif';const wide=numbers.map(i=>Math.max(66,p.measureText(lines[i]!.num).width+26)),total=wide.reduce((a,b)=>a+b+8,-8),fit=Math.min(1,(c.width-16)/total)
  let x=(c.width-total*fit)/2
  numbers.forEach((i,j)=>{const u=wide[j]!*fit;p.fillStyle='#'+lines[i]!.body.toString(16).padStart(6,'0');p.beginPath();p.roundRect(x,86,u,58,16);p.fill();p.fillStyle='#4d3426';p.fillText(lines[i]!.num,x+u/2,117,u-10);x+=u+8*fit})
  map.needsUpdate=true
 }
 draw();if(!document.fonts.check('62px Jua',name))void document.fonts.load('62px Jua',name+'0123456789-').then(draw,()=>{})
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.8,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.18}))
}
// The post of a stop: a round yellow plate with a bus on it and where it goes.
export function busStop(place:string,seed:number,numbers?:readonly number[]){
 const tall=numbers?.52:.36,mid=numbers?1.44:1.52
 const root=new T.Group(),k=railJoiner(640+seed);root.name='bus-stop'
 turned(k,0x6b4a3a,0,0,0,[[.2,0],[.2,.05],[.1,.1],[.05,.16],[.045,1.36],[0,1.36]],12)
 // The board sits on top of the post, so both sides can be read.
 k.box(0x6b4a3a,0,mid,0,numbers?1.28:1.06,tall,.09,undefined,0);k.pole(0x6b4a3a,0,1.76,0,.045,.16)
 disc(k,0xfff6e0,0,2.12,0,.36,.08);disc(k,0xffc83d,0,2.12,0,.315,.11)
 for(const e of [1,-1])k.within(0,0,0,{ry:e>0?0:Math.PI},()=>{
  for(const [y,w,h,c] of [[2.14,.36,.24,0xfff6e0],[2.18,.29,.09,0x4f9c93]] as const)k.box(c,0,y,c===0xfff6e0?.06:.066,w,h,.03,undefined,0)
  for(const s of [-1,1])disc(k,0x42403f,s*.1,2.0,.065,.042,.03)
 })
 root.add(k.bake('bus-stop'))
 const first=numbers?stopFace(place,numbers,1.2,.5):signFace(place,.98,.28)
 for(const e of [1,-1]){const face=e>0?first:first.clone();face.position.set(0,numbers?1.44:1.52,e*.048);face.rotation.y=e>0?0:Math.PI;root.add(face)}
 return root
}
