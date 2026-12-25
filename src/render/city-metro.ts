import * as T from 'three'
import {kit,type Kit} from './city-kit.ts'

// 미래도시 commuter train at real size, for the city viaduct: four 19.5 m
// stainless cars, 3.12 m wide, roof at 3.75 m over the rail, four pairs
// of sliding doors a side, two bogies a car (14 m apart), a single-arm
// pantograph reaching the contact wire 5.1 m up, and slanted cab ends.
// The door leaves are a separate mesh so they can slide open at the stop.
// Local frame: +x forward, rail top at y=0, track centre at z=0.
const {PI}=Math
export const metro={carLength:19.5,gap:.6,width:3.12,roof:3.75,floor:1.13,wire:5.1,cars:4}
export const metroLength=metro.cars*metro.carLength+(metro.cars-1)*metro.gap
const steel=0xd8dde0,band=0x2f8fa0,band2=0xffc85a,glass=0x34505f,skirt=0x3c4a55,ink=0x232c33
const doorAt=[-7.35,-2.45,2.45,7.35],doorW=1.3,doorH=1.9

function section(len:number){
 const w=metro.width/2,low=.95,top=metro.roof,r=.62,s=new T.Shape()
 s.moveTo(-w+.12,low);s.lineTo(w-.12,low);s.quadraticCurveTo(w,low,w,low+.3)
 s.lineTo(w,top-r);s.quadraticCurveTo(w,top,w-r,top);s.lineTo(-w+r,top);s.quadraticCurveTo(-w,top,-w,top-r)
 s.lineTo(-w,low+.3);s.quadraticCurveTo(-w,low,-w+.12,low)
 const g=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false,curveSegments:5});g.rotateY(PI/2);g.translate(-len/2,0,0)
 return g
}
// Cab nose: a slanted face, extruded across the width with rounded edges.
function nose(){
 const s=new T.Shape(),pts:[number,number][]=[[0,.95],[.75,.95],[.98,1.25],[1.0,1.9],[.92,2.25],[.52,3.4],[.25,3.68],[0,3.75]]
 s.moveTo(0,.95);for(const [x,y] of pts.slice(1))s.lineTo(x,y);s.lineTo(0,3.75)
 const w=metro.width-.16,g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelThickness:.08,bevelSize:.06,bevelSegments:2,curveSegments:4})
 g.translate(0,0,-w/2);return g
}
function bogie(k:Kit,x:number){
 k.box(skirt,x,.62,0,2.9,.22,2.2)
 for(const s of [-1,1]){
  k.box(ink,x,.52,s*.98,3.1,.32,.12)
  for(const a of [-1.15,1.15]){
   k.cyl(0x4b555e,x+a,.43,s*.74,.43,.12,16,1,0,PI/2)
   k.cyl(0xc4ccd1,x+a,.43,s*.86,.16,.06,10,1,0,PI/2)
   k.box(0x56616b,x+a,.55,s*.98,.36,.2,.2)
  }
  // Coil springs and the damper between frame and body.
  for(const a of [-.5,.5])k.cyl(0xd9a24a,x+a,.82,s*.98,.1,.26,8)
  k.box(0x6b7782,x,.88,s*1.05,.9,.08,.14)
 }
}
function sides(k:Kit,x:number,len:number,cab:-1|0|1){
 for(const s of [-1,1]){
  const z=s*(metro.width/2+.005)
  // Livery: teal band under the windows, a fine yellow line below it.
  k.box(band,x,1.62,z,len-.3,.22,.02)
  k.box(band2,x,1.44,z,len-.3,.06,.02)
  k.box(skirt,x,1.02,s*(metro.width/2-.02),len-.4,.14,.04)
  // Ribbed stainless lower panels.
  for(let u=-len/2+.6;u<len/2-.4;u+=.42)k.box(0xc9cfd3,x+u,1.22,z,.05,.3,.015)
  for(const d of doorAt){
   if(cab===1&&d>8||cab===-1&&d<-8)continue
   k.box(ink,x+d,metro.floor+doorH/2,s*(metro.width/2+.002),doorW+.14,doorH+.12,.02)
   k.box(0xffd36a,x+d,metro.floor+doorH+.16,z,.7,.05,.03)
  }
  // Windows between the doors and at the car ends.
  for(const [u,w] of [[0,3.1],[-4.9,3.1],[4.9,3.1],[-9.05,.9],[9.05,.9]] as const){
   if(cab===1&&u>8||cab===-1&&u<-8)continue
   k.box(0xe7ebee,x+u,2.4,z,w+.1,1.0,.02)
   k.box(glass,x+u,2.4,s*(metro.width/2+.012),w,.86,.01)
   k.box(0xb9c0c5,x+u,2.4,s*(metro.width/2+.014),.05,.86,.01)
  }
  k.box(0xc2c9ce,x,3.35,s*(metro.width/2-.05),len-.3,.05,.08)
 }
 // Roof: two air-conditioning units with grilles, a walkway strip.
 for(const a of [-len*.27,len*.27]){
  k.box(0xd0d6d9,x+a,metro.roof+.18,0,2.6,.36,1.9)
  for(let i=0;i<6;i++)k.box(0x8e9aa3,x+a-1.05+i*.42,metro.roof+.37,0,.05,.02,1.6)
 }
 k.box(0xb8bfc4,x,metro.roof+.02,0,len-1,.03,.5)
}
function gangway(k:Kit,x:number){
 k.box(0x38434c,x,2.2,0,metro.gap+.2,2.5,1.5)
 for(let i=0;i<4;i++)k.box(0x56636e,x-metro.gap/2+.1+i*.14,2.2,0,.04,2.6,1.6)
 k.box(ink,x,.98,0,metro.gap+.6,.16,.24)
}
function cab(k:Kit,x:number,dir:1|-1){
 const n=nose();k.geo(n,steel,x,0,0,1,1,1,dir>0?0:PI)
 // Raked windscreen, destination display, head or tail lamps, coupler, plough.
 const lean=Math.atan2(.4,1.15)
 k.box(glass,x+dir*.76,2.8,0,.05,1.18,2.5,0,0,dir*lean)
 k.box(ink,x+dir*.92,3.45,0,.04,.24,1.4,0,0,dir*lean)
 k.box(0xffb23a,x+dir*.935,3.45,0,.03,.14,1.1,0,0,dir*lean)
 k.box(band,x+dir*1.0,1.6,0,.05,.24,2.9)
 for(const s of [-1,1]){
  k.box(ink,x+dir*1.0,1.9,s*1.08,.05,.18,.46)
  k.box(dir>0?0xfff3cf:0xff5a4e,x+dir*1.03,1.9,s*1.08,.03,.12,.38)
 }
 k.box(skirt,x+dir*.85,.82,0,.4,.3,2.8)
 k.box(0x4c5964,x+dir*1.02,.62,0,.12,.32,2.4,0,0,dir*.35)
 k.box(ink,x+dir*1.2,.98,0,.4,.16,.24)
}
function pantograph(k:Kit,x:number){
 const roof=metro.roof,base=roof+.3,head=metro.wire
 k.box(ink,x,base,0,1.6,.08,1.1)
 for(const s of [-1,1])for(const q of [-1,1])k.cyl(0xe7e1d0,x+q*.6,roof+.15,s*.4,.07,.26,8)
 const bar=(ax:number,ay:number,bx:number,by:number,t:number)=>{const len=Math.hypot(bx-ax,by-ay);k.box(0x8a98a4,(ax+bx)/2,(ay+by)/2,0,len,t,t,0,0,Math.atan2(by-ay,bx-ax))}
 const hinge=[x-.7,base+.05] as const,knee=[x+.55,roof+.85] as const,top=[x-.05,head-.1] as const
 bar(hinge[0],hinge[1],knee[0],knee[1],.09);bar(knee[0],knee[1],top[0],top[1],.07);bar(x-.4,base+.05,knee[0]-.15,knee[1]-.08,.035)
 k.box(ink,top[0],top[1]+.03,0,.14,.06,1.9);k.box(0x2b2b2b,top[0],head-.02,0,.08,.04,1.5)
 for(const s of [-1,1])k.box(ink,top[0],top[1]-.05,s*.98,.08,.06,.18,0,s*.5)
}

export function cityMetro(){
 const root=new T.Group();root.name='city-metro'
 const k=kit(),doors=kit(),{carLength:L,gap,cars}=metro,shell=section(L)
 const step=L+gap,first=(metroLength-L)/2
 for(let c=0;c<cars;c++){
  const x=first-c*step,lead=c===0,tail=c===cars-1,cabSide:-1|0|1=lead?1:tail?-1:0
  const body=lead||tail?section(L-1):shell
  k.geo(body,steel,x+(lead?-.5:tail?.5:0),0,0)
  sides(k,x,L,cabSide)
  for(const b of [-6.9,6.9])bogie(k,x+b)
  if(c===1)pantograph(k,x-4)
  if(!tail)gangway(k,x-L/2-gap/2)
  if(lead)cab(k,x+L/2-1,1)
  if(tail)cab(k,x-L/2+1,-1)
  // Door leaves, each pair parting from the middle.
  for(const s of [-1,1])for(const d of doorAt)for(const q of [-1,1]){
   if(lead&&d>8||tail&&d<-8)continue
   doors.box(0xcfd5d8,x+d+q*doorW/4,metro.floor+doorH/2,s*(metro.width/2+.012),doorW/2-.03,doorH,.03)
   doors.box(glass,x+d+q*doorW/4,metro.floor+doorH*.66,s*(metro.width/2+.03),doorW/2-.24,doorH*.4,.01)
  }
 }
 root.add(k.mesh('city-metro-body',new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.32})))
 // Each leaf slides outward along the car by its own half width.
 const leaves=doors.mesh('city-metro-doors',new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.32}))
 const pos=leaves.geometry.getAttribute('position'),home=Float32Array.from(pos.array as Float32Array)
 // A leaf's vertices all share the side of its door centre, so whole leaves move together.
 const leafSide=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i+=36){let m=0;for(let j=i;j<i+36&&j<pos.count;j++)m+=pos.getX(j);m/=Math.min(36,pos.count-i);let best=0,dist=1e9
  for(let c=0;c<cars;c++)for(const d of doorAt){const cx=first-c*step+d;if(Math.abs(m-cx)<dist){dist=Math.abs(m-cx);best=cx}}
  for(let j=i;j<i+36&&j<pos.count;j++)leafSide[j]=Math.sign(m-best)}
 root.add(leaves)
 let open=0
 return {root,tick(dt:number,doorsOpen:boolean){
  const target=doorsOpen?1:0,next=open+Math.sign(target-open)*Math.min(Math.abs(target-open),dt/1.6)
  if(next===open)return
  open=next
  const ease=open*open*(3-2*open)
  for(let i=0;i<pos.count;i++)pos.setX(i,home[i*3]!+leafSide[i]!*ease*(doorW/2-.02))
  pos.needsUpdate=true
 }}
}
