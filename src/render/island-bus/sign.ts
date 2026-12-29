import * as T from 'three'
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
// The post of a stop: a round yellow plate with a bus on it and where it goes.
export function busStop(place:string,seed:number){
 const root=new T.Group(),k=railJoiner(640+seed);root.name='bus-stop'
 turned(k,0x6b4a3a,0,0,0,[[.2,0],[.2,.05],[.1,.1],[.05,.16],[.045,1.36],[0,1.36]],12)
 // The board sits on top of the post, so both sides can be read.
 k.box(0x6b4a3a,0,1.52,0,1.06,.36,.09,undefined,0);k.pole(0x6b4a3a,0,1.76,0,.045,.16)
 disc(k,0xfff6e0,0,2.12,0,.36,.08);disc(k,0xffc83d,0,2.12,0,.315,.11)
 for(const e of [1,-1])k.within(0,0,0,{ry:e>0?0:Math.PI},()=>{
  for(const [y,w,h,c] of [[2.14,.36,.24,0xfff6e0],[2.18,.29,.09,0x4f9c93]] as const)k.box(c,0,y,c===0xfff6e0?.06:.066,w,h,.03,undefined,0)
  for(const s of [-1,1])disc(k,0x42403f,s*.1,2.0,.065,.042,.03)
 })
 root.add(k.bake('bus-stop'))
 for(const e of [1,-1]){const face=signFace(place,.98,.28);face.position.set(0,1.52,e*.048);face.rotation.y=e>0?0:Math.PI;root.add(face)}
 return root
}
