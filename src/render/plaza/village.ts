import {rolled} from '../../world/land/chance.ts'
import {onGrowingGround} from '../../world/farming/growing-grounds.ts'
import {cover} from '../people/walker-window.ts'
import {homeReserved} from '../../world/nature/forage.ts'
import {stationReserved} from '../../world/city/city.ts'
import {marketReserved} from '../../world/plaza/high-street.ts'
import {nurseryReserved} from '../../world/homes/boksul-yard.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {nearYard} from '../../world/homes/yard.ts'
import {onFormerMeadow} from '../../world/farming/fields.ts'
import {nearStage} from '../../world/plaza/concert.ts'
import {nearPond} from '../../world/waterpark/waters.ts'
import {homeHeight} from '../../world/homes/home.ts'
import {habitatPlacement} from '../../world/plaza/placement.ts'
import {nearGardenLane,homeLots} from '../../world/talk/community.ts'
import {span} from '../../world/harbor/harbor.ts'
import * as T from 'three'
import {group,shape,box,oval,batch} from '../pets/toys.ts'
import {places} from '../../world/land/walk.ts'
import {addFacadeHardware} from '../parts/facade-hardware.ts'
import {gardenWalk} from '../online/garden-walk.ts'
import {litGlass} from '../parts/window-glow.ts'
import {joiner,slope} from '../parts/house-kit.ts'
import {homeSites} from '../../world/homestead/sites.ts'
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
export function cottage(root:T.Group,x:number,z=-4,paint?:number,finish:CottageFinish=honey,yard=-1){
 const g=group(root,x,0,z)
 g.rotation.y=x<0?.16:-.16
 const roof=paint??(x<0?0xe35b44:0x269a90),{wood}=finish,rose=paint===0xf34d90
 const shade=(c:number,by:number)=>new T.Color(c).multiplyScalar(by).getHex()
 const k=joiner(yard+7+(roof%89))
 g.userData.paint={roof,wall:finish.wall}
 // Plaster over a timber frame, on a course of field stones.
 k.stones(shade(finish.step,.94),0,0,0,3.3,.32,2.44,2,.4,shade(wood,.7))
 k.clapboard(finish.wall,.3,1.72,1.59,1.17,7,shade(finish.wall,.72))
 for(const s of [-1,1])for(const e of [-1,1])k.box(wood,1.56*s,1.13,1.15*e,.15,1.78,.15)
 k.box(finish.trim,0,2.04,0,3.42,.2,2.6)
 for(let j=-4;j<=4;j++)k.box(wood,j*.4,1.93,1.27,.1,.1,.14)
 const line=slope(1.98,1.42,7,.22),tile=yard%2?'square' as const:'round' as const
 if(rose){for(let i=0;i<8;i++)k.box(finish.wall,0,2.13+i*.15,0,3.32-i*.374,.24,2.34);g.add(atelierMesh('gable'))}
 else k.gable({line,y:2.12,half:1.54,fill:finish.wall,wall:1.15,trim:finish.trim,colors:[roof,shade(roof,.82),shade(roof,1.14)],tile,step:.3})
 for(const s of [-1,1]){
  k.box(wood,1.04*s,.736,1.42,.89,.13,.2);k.box(finish.trim,1.04*s,.8,1.531,.933,.06,.07)
  for(const e of [-1,1])k.box(wood,(1.04+e*.32)*s,.6,1.33,.07,.2,.24,{rx:.35})
  if(rose)continue
  for(let j=0;j<5;j++){
   const u=s*(.74+j*.15)
   k.ball(j%2?0x3c8950:0x55a04f,u,.86,1.42,.1,.11,.09)
   k.ball(finish.flowers[j%finish.flowers.length]!,u,.96+.05*(j%2),1.46,.062)
  }
 }
 // Attic light with a turned surround.
 const ring=new T.TorusGeometry(.31,.05,6,22);ring.scale(1,1.2,1)
 k.put(ring,wood,0,2.52,1.25);ring.dispose()
 litGlass(oval(g,0xffda77,0,2.52,1.2,.29,.35,.06),0xffda77)
 k.box(wood,0,2.52,1.275,.56,.04,.04);k.box(wood,0,2.52,1.275,.04,.68,.04)
 // Door of upright boards, with a leaf wreath and a small lantern shelf.
 for(const s of [-1,1])k.box(wood,s*.455,.8,1.23,.12,1.62,.18)
 k.box(wood,0,1.6,1.23,1.04,.13,.2)
 for(let j=0;j<5;j++)k.box(roof,(j-2)*.158,.8,1.3,.152,1.42,.07,undefined,.05)
 for(const y of [.36,1.36])k.box(shade(roof,.78),0,y,1.34,.72,.07,.02)
 k.ball(0xffd652,.27,.69,1.37,.06)
 for(let j=0;j<11;j++){const a=j*.571;k.ball(j%2?0x34784a:0x4b935a,.19*Math.cos(a),1.13+.2*Math.sin(a),1.37,.085,.05,.035,{rz:a+.8})}
 for(const [u,v] of [[0,.93],[.12,.98],[-.12,.98]] as const)k.ball(finish.berry,u,v,1.4,.045)
 // A brick stack with a soot-dark lip.
 k.stones(shade(finish.trim,.86),1,2.45,-.43,.5,1.02,.5,6,.24,shade(wood,.75))
 k.box(shade(finish.trim,1.08),1,3.51,-.43,.64,.13,.64);k.pole(shade(wood,.6),1,3.62,-.43,.14,.14)
 k.box(finish.step,0,.1,1.49,1.28,.2,.5);k.box(roof,0,.206,1.546,.843,.024,.282)
 k.box(wood,-.544,1.56,1.33,.13,.06,.26)
 litGlass(box(g,0xffdf87,-.544,1.436,1.419,.154,.218,.15),0xffdf87,.06,1.25)
 for(const h of [1.328,1.55])k.box(0x634234,-.544,h,1.419,.195,.04,.19)
 for(const s of [-1,1]){
  for(const e of [-1,1])k.box(wood,s*1.04+e*.345,1.15,1.24,.09,.88,.16)
  k.box(wood,s*1.04,1.56,1.25,.86,.1,.2)
  litGlass(box(g,0xffef98,s*1.04,1.15,1.23,.62,.74,.06),0xffef98)
  for(const [j,e] of [-1,1].entries())litGlass(shape(g,drapes[j]!,0xfff1df,s*1.04+e*.3,1.15,1.27),0xfff1df,.05,.34)
  k.box(wood,s*1.04,1.15,1.3,.045,.74,.045);k.box(wood,s*1.04,1.15,1.3,.62,.045,.045)
 }
 for(let i=0;i<10;i++){
  const u=i*.35-1.575
  k.box(wood,u,1.9,1.35,.014,.13,.014)
  const bulb=finish.lights[i%finish.lights.length]!
  litGlass(oval(g,bulb,u,1.81,1.35,.06),bulb,.04,.8)
 }
 // What the owner keeps under the eaves.
 if(yard%3===0){k.woodpile(0x9b6240,0xe9bd84,-1.86,.35,Math.PI/2);k.barrel(0xb5794a,0x6b5a50,1.84,.55,.5)}
 if(yard%3===1){k.pot(0xc9784e,0x4d9450,finish.flowers[0]!,-1.84,.75,1.15);k.pot(0x5b94a5,0x4d9450,finish.flowers[1]!,-1.86,.3,.9);k.crate(0xc08a55,1.86,0,.35,.36,.15)}
 if(yard%3===2){k.crate(0xc08a55,-1.86,0,.3,.38,.2);k.crate(0xb57c4c,-1.84,.38,.32,.28,-.2);k.pot(0xd4956a,0x5a9c4e,finish.flowers[0]!,1.86,.6,1.2)}
 g.add(k.bake('cottage-paint'))
 addFacadeHardware(g,'home',wood)
 return g
}
export function village(scene:T.Scene){
 const root=group(scene)
 const grain=new T.SphereGeometry(1,5,3)
 for(const h of homeSites.slice(0,2))cottage(root,h.x/span,h.z/span)
 for(const obj of root.children)obj.scale.set(.38,.66,.38)
 const rand=rolled(981)
 gardenWalk(scene)
 for(let i=0;i<670;i++){
  const x=rand()*21-10.5,z=rand()*21-10.5
  if(nearPond(x,z,1.15)||Math.abs(homeHeight(x,z))>.01)continue
  const u=x*span,v=z*span
  if(!habitatPlacement('home',0,u,v)||homeReserved(u,v)||stationReserved(u,v)||marketReserved(u,v,.3)||nurseryReserved(u,v)||nearGardenLane(u,v,1.77)||Math.hypot(u,v-2.2)<7.3||Math.abs(u)<3.6&&v<0&&v>-14||
   homeLots.some(([a,b])=>Math.abs(a-u)<3.15&&Math.abs(b-v)<3.8)||v>=0&&v<56&&Math.abs(x-.55*Math.sin(z/1.5))<.41)continue
  // Clover flecks sit close to the lawn tone so they read as growth, not scraps.
  shape(root,grain,i%3?0x86bf4d:0x6ca944,x,.004,z,.03+rand()*.05,.006,.034).rotation.y=rand()*6
  if(i%13||onGrowingGround(u,v)||nearYard(x*span,z*span)||onFormerMeadow(x*span,z*span)||nearStage(x*span,z*span)||Math.abs(x)<2||Math.hypot(x,z)<4.5)continue
  for(let j=0;j<5;j++)oval(root,i%2?0xfffbe5:0xff9184,x+.09*Math.cos(j*1.257),.16,z+.09*Math.sin(j*1.257),.083,.063,.08)
  oval(root,0xffbf28,x,.199,z,.068)
  oval(root,0x4a9d4a,x,.07,z,.036,.094,.035)
 }
 batch(root)
 cover(root)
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
