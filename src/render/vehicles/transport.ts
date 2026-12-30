import * as T from 'three'
import {batch,group,shape} from '../pets/toys.ts'

export type Motion=(seconds:number)=>void
export const sides=[-1,1],gold=0xffbd52,wood=0x87452f,cream=0xffefc9,ink=0x362437
export type Outline=readonly [number,number][]
export const lozenge:Outline=[[-1,0],[0,.8],[1,0],[0,-.8]]
const library=new Map<string,T.ExtrudeGeometry>()

// Authored side profiles in XY. Keep bevels within the prescribed depth
// so fitted pieces share a common seam even after the node rotates.
export function cut(p:T.Group,color:number,outline:Outline,thickness:number,edge=.025,x=0,y=0,z=0){
 const b=Math.min(edge,thickness*.32)
 const key=outline.join('/')+'|'+thickness+'|'+b
 let geo=library.get(key)
 if(!geo){
  const path=new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)))
  const depth=thickness-2*b
  geo=new T.ExtrudeGeometry(path,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,steps:1})
  geo.translate(0,0,-depth/2)
  library.set(key,geo)
 }
 return shape(p,geo,color,x,y,z)
}

export function panel(p:T.Group,color:number,outline:Outline,thickness:number,h:number,side=1){
 const m=cut(p,color,outline,thickness,.018,0,h)
 m.rotation.x=side*Math.PI/2
 return m
}

export function badge(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number){
 const mark=cut(p,c,lozenge,.022,.006,x,y,z)
 mark.scale.set(w,h,1)
 return mark
}

// Mirrored wings share a shoulder and wrist. The flight membrane and
// feather fans bend about the wrist without separating from the arm.
export function wing(root:T.Group,id:string,s:number,animate:Motion[]){
 const dragon=id==='lava',glider=id==='squirrel',ship=id==='sky'
 const edge=dragon?0x932d44:glider?0x90442f:ship?0x265783:0x2975b4
 const down=dragon?0xff873e:glider?0xf1aa66:ship?cream:0xc5fcff
 const shoulder=group(root,.11,ship?-.26:-.32,.63*s)
 if(ship)shoulder.name='deck-wing'
 panel(shoulder,edge,[[-1.14,0],[.94,-.14],[.76,.51],[.38,1.15],[-.78,1.09]],.183,0,s)
 panel(shoulder,down,[[-.95,.09],[.76,.02],[.34,1.1],[-.67,1.09]],.059,.089,s)
 const tip=group(shoulder,0,0,s*1.01)
 if(dragon){
  panel(tip,down,[[.46,-.09],[.19,.76],[-.26,1.46],[-1.13,2.12],[-1.05,1.52],[-1.28,1.16],[-1.57,1.03],[-1.3,.62],[-1.12,.05],[-.6,-.078]],.091,0,s)
  panel(tip,edge,[[.33,-.08],[.54,-.05],[.23,.82],[-.25,1.53],[-1.14,2.15],[-.44,1.41],[.06,.73]],.139,.024,s)
  panel(tip,edge,[[.04,.68],[.18,.78],[-1.56,1.04],[-.57,.72]],.052,.055,s)
  panel(tip,edge,[[.11,.71],[.08,.83],[-1.1,.06]],.055,.053,s)
  panel(tip,cream,[[.08,.69],[.48,.85],[.15,.92]],.117,.068,s)
 }else if(glider){
  panel(tip,edge,[[.48,-.12],[.92,1.38],[.38,1.08],[-.17,.93],[-1.03,1.21],[-.79,-.08]],.111,0,s)
  panel(tip,down,[[.34,-.08],[.74,1.13],[.12,.82],[-.88,1.02],[-.68,-.05]],.045,.061,s)
  for(const x of [-.91,.73])panel(tip,cream,[[x-.17,1],[x+.13,1.09],[x+.16,1.39],[x+.044,1.31],[x-.033,1.41],[x-.18,1.24]],.118,.01,s)
 }else{
  for(let j=0;j<6;j++){
   const x=.48-j*.268,length=(ship?1.51:1.97)-.18*j
   const blade=group(tip,x,.019*j,0)
   panel(blade,j%2?down:ship?0xffd58d:0x71d0ef,
    [[-.24,-.13],[.11,-.1],[.14,.25*length],[-.09,.69*length],[-.51,length],[-.43,.57*length]],.093,0,s)
   panel(blade,ship?gold:cream,[[-.106,.05],[-.04,.11],[-.393,length*.82]],.025,.048,s)
  }
 }
 batch(tip)
 animate.push(t=>{
  if(root.userData.berthed){shoulder.rotation.x=-s*.78;tip.rotation.x=-s*.75;tip.rotation.y=0;return}
  const phase=t*(dragon?4.96:ship?3.4:glider?2.13:6.15)
  const amplitude=glider?.066:ship?.19:.398
  shoulder.rotation.x=-s*(.11+amplitude*Math.sin(phase))
  tip.rotation.x=-s*amplitude*.77*Math.sin(phase-.78)
  tip.rotation.y=-s*(.114+.084*Math.cos(phase))
 })
}
