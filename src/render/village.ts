import {homeReserved} from '../world/forage.ts'
import {constructionReserved} from '../world/construction-site.ts'
import {stationReserved} from '../world/city.ts'
import {marketReserved} from '../world/high-street.ts'
import {nurseryReserved} from '../world/boksul-yard.ts'
import {atelierMesh} from './atelier.ts'
import {nearYard} from '../world/yard.ts'
import {nearMeadow} from '../world/meadow.ts'
import {nearStage} from '../world/concert.ts'
import {nearPond} from '../world/waters.ts'
import {forms} from './forms.ts'
import {homeHeight} from '../world/home.ts'
import {habitatPlacement} from '../world/placement.ts'
import {nearGardenLane,homeLots} from '../world/community.ts'
import {span} from '../world/harbor.ts'
import * as T from 'three'
import {group,shape,box,oval,batch} from './toys.ts'
import {houses,trees,places} from '../world/walk.ts'
import {addFacadeHardware} from './facade-hardware.ts'
import {gardenWalk} from './garden-walk.ts'
import {litGlass} from './window-glow.ts'

// Curtains gathered to each side of the pane, tied a little below the middle.
function drape(side:number){
 const edge=[[0,.33],[-.2,.33],[-.17,.14],[-.075,-.07],[-.12,-.2],[-.13,-.33],[0,-.33]] as const
 const cut=new T.Shape((side<0?[...edge].reverse().map(([x,y])=>[-x,y] as const):edge).map(([x,y])=>new T.Vector2(x,y)))
 return new T.ExtrudeGeometry(cut,{depth:.012,bevelEnabled:false})
}
const drapes=[drape(-1),drape(1)]
type CottageFinish={
 wall:number,wood:number,trim:number,frost:number,planter:number,
 flowers:readonly number[],lights:readonly number[],berry:number,step:number
}
const honey:CottageFinish={
 wall:0xffdfa0,wood:0x955033,trim:0xe99d5c,frost:0xfff8ef,planter:0xc77843,
 flowers:[0xffce48,0xfc6153],lights:[0xf95448,0xffe779,0xfdf8ed],berry:0xe34841,step:0xcb8850
}
export function cottage(root:T.Group,x:number,z=-4,paint?:number,finish:CottageFinish=honey){
 const g=group(root,x,0,z)
 g.rotation.y=x<0?.16:-.16
 const roof=paint??(x<0?0xe35b44:0x269a90),{wood}=finish
 const tile=new T.Color(roof).multiplyScalar(.74).getHex()
 box(g,finish.wall,0,1,0,3.18,2,2.34)
 box(g,wood,0,.155,0,3.29,.31,2.41)
 box(g,finish.trim,0,2.06,0,3.4,.24,2.64)
 for(let i=0;i<8;i++){
  box(g,finish.wall,0,2.13+i*.15,0,3.32-i*.374,.24,2.34)
 }
 if(paint===0xf34d90)g.add(atelierMesh('gable'))
 else for(let i=0;i<10;i++){
  const z=-1.385+i*.308
  shape(g,forms.roof,i%2?roof:tile,0,2.12,z,1.99,1.94,.165)
  if(i===0||i===9)continue
  shape(g,forms.roof,finish.frost,0,2.212,z,1.988,1.942,.156)
 }
 for(const s of [-1,1]){
  box(g,wood,1.49*s,1.15,1.18,.119,1.89,.11)
  box(g,wood,1.04*s,.736,1.433,.89,.151,.23)
  box(g,finish.trim,1.04*s,.79,1.531,.933,.062,.096)
  if(paint===0xf34d90)continue
  for(let j=0;j<4;j++){
   const u=s*(.76+j*.17)
   shape(g,forms.leaf,0x3c8950,u,.8,1.43,.23,.25,.21)
   oval(g,finish.flowers[j%finish.flowers.length]!,u,.931+.05*(j%2),1.472,.072)
  }
 }
 oval(g,wood,0,2.52,1.18,.342,.41,.08)
 litGlass(oval(g,0xffda77,0,2.52,1.24,.277,.335,.06),0xffda77)
 box(g,wood,0,2.52,1.295,.55,.043,.042)
 box(g,wood,0,2.52,1.295,.042,.68,.042)
 for(let j=0;j<5;j++){
  oval(g,0x34784a,.18*Math.cos(j*1.257),1.17+.2*Math.sin(j*1.257),1.386,.109,.119,.043)
 }
 oval(g,finish.berry,0,.961,1.443,.076)
 box(g,wood,1,3,-.43,.48,1.05,.49)
 box(g,0xffc98c,1,3.54,-.43,.6,.15,.62)
 box(g,wood,0,.79,1.207,.98,1.6,.16)
 box(g,roof,0,.78,1.313,.79,1.44,.074)
 oval(g,0xffd652,.26,.69,1.39,.073)
 box(g,finish.step,0,.1,1.49,1.28,.2,.5)
 box(g,roof,0,.206,1.546,.843,.024,.282)
 // Wall sconce mounted to the door frame.
 box(g,wood,-.544,1.56,1.298,.182,.072,.316)
 litGlass(box(g,0xffdf87,-.544,1.436,1.419,.154,.218,.15),0xffdf87,.06,1.25)
 for(const h of [1.328,1.55])box(g,0x634234,-.544,h,1.419,.195,.04,.19)
 for(const s of [-1,1]){
  box(g,wood,s*1.04,1.15,1.2,.77,.88,.12)
  litGlass(box(g,0xffef98,s*1.04,1.15,1.29,.61,.72,.08),0xffef98)
  for(const [j,e] of [-1,1].entries())litGlass(shape(g,drapes[j]!,0xfff1df,s*1.04+e*.3,1.15,1.331),0xfff1df,.05,.34)
  box(g,wood,s*1.04,1.15,1.35,.05,.72,.055)
  box(g,wood,s*1.04,1.15,1.35,.65,.05,.055)
  box(g,finish.planter,s*1.04,.7,1.37,.85,.13,.27)
 }
 for(let i=0;i<10;i++){
  const u=i*.35-1.575
  box(g,wood,u,1.93,1.313,.017,.26,.032)
  const bulb=finish.lights[i%finish.lights.length]!
  litGlass(oval(g,bulb,u,1.81,1.318,.071),bulb,.04,.8)
 }
 addFacadeHardware(g,'home',wood)
 return g
}
export function village(scene:T.Scene,orchard:T.Group[]=[]){
 const root=group(scene)
 const grain=new T.SphereGeometry(1,5,3)
 for(const x of houses)cottage(root,x)
 for(const [x,z] of trees){
  const g=group(scene,x,0,z)
  orchard.push(g)
  g.scale.set(.38,.66,.38)
  g.add(atelierMesh('apple'))
 }
 for(const obj of root.children)obj.scale.set(.38,.66,.38)
 let n=981
 function rand(){n=(n*16807)%2147483647;return n/2147483647}
 gardenWalk(scene)
 for(let i=0;i<670;i++){
  const x=rand()*21-10.5,z=rand()*21-10.5
  if(nearPond(x,z,1.15)||Math.abs(homeHeight(x,z))>.01)continue
  const u=x*span,v=z*span
  if(!habitatPlacement('home',0,u,v)||homeReserved(u,v)||constructionReserved(u,v)||stationReserved(u,v)||marketReserved(u,v,.3)||nurseryReserved(u,v)||nearGardenLane(u,v,1.77)||Math.hypot(u,v-2.2)<7.3||Math.abs(u)<3.6&&v<0&&v>-14||
   homeLots.some(([a,b])=>Math.abs(a-u)<3.15&&Math.abs(b-v)<3.8)||v>=0&&v<56&&Math.abs(x-.55*Math.sin(z/1.5))<.41)continue
  // Clover flecks sit close to the lawn tone so they read as growth, not scraps.
  shape(root,grain,i%3?0x86bf4d:0x6ca944,x,.004,z,.03+rand()*.05,.006,.034).rotation.y=rand()*6
  if(i%13||nearYard(x*span,z*span)||nearMeadow(x*span,z*span)||nearStage(x*span,z*span)||Math.abs(x)<2||Math.hypot(x,z)<4.5)continue
  for(let j=0;j<5;j++)oval(root,i%2?0xfffbe5:0xff9184,x+.09*Math.cos(j*1.257),.16,z+.09*Math.sin(j*1.257),.083,.063,.08)
  oval(root,0xffbf28,x,.199,z,.068)
  oval(root,0x4a9d4a,x,.07,z,.036,.094,.035)
 }
 batch(root)
 return places.map(([x,z],i)=>{
  const g=group(scene,x,.42,z),c=i%2?0x8463c9:0xf45146
  g.scale.set(.26,.56,.26)
  box(g,c,0,0,0,.64,.55,.64)
  box(g,0xffdf62,0,0,0,.11,.58,.67)
  box(g,0xffdf62,0,0,0,.67,.58,.11)
  for(const s of [-1,1])oval(g,0xffdb3c,s*.117,.34,0,.165,.09,.09).rotation.z=s*.45
  return g
 })
}
