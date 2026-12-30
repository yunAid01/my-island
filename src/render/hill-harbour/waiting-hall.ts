import * as T from 'three'
import {islandWeather} from '../../island-time.ts'
import {hallGates} from '../../world/homestead/harbour-hall.ts'
import {interior} from '../../world/shops/shop-interiors.ts'
import {nightfall} from '../../world/sky/sunlight.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {liner} from '../cruise/liner.ts'
import {brick,copper,cream,gold,lathe,navy} from '../grand-station/kit.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {counter,till,type ShopScene} from '../shops/shop-goods.ts'
import {shopRoom,type RoomLook} from '../shops/shop-room.ts'
import {roomStaff} from '../staff/work-motions.ts'
import {group} from '../pets/toys.ts'
import {bench,luggage} from './pier.ts'
import {sailingBoard} from './sailing-board.ts'
import {seaGate} from './sea-gate.ts'
import {seaChart} from './sea-chart.ts'

const look:RoomLook={floor:'tile',floorColors:[0xf4e7cc,0xe9d3ac],wall:0xf8ecd4,panel:0x9c4f3d,trim:0x6b3f30,back:0x2b3f52}
const plum=0x7a5593,sea=0x2f7da8
// Coloured runners lead from the front mat to either gate.
function runners(k:Joiner,wall:number){
 for(const [x,c] of [[hallGates.park,plum],[hallGates.lap,sea]] as const){
  const s=Math.sign(x),lane=(cx:number,cz:number,w:number,d:number)=>{k.box(gold,cx,.012,cz,w+.14,.02,d+.14);k.box(c,cx,.022,cz,w,.024,d)}
  lane(s*3.95,2.9,5.2,1.1);lane(x,(wall+4.65)/2,1.1,2.25-wall)
 }
}
// A compass rose where the two runners meet.
function compass(k:Joiner,z:number){
 for(const [i,[r,c]] of ([[1.5,navy],[1.38,cream],[1,0xd8b98a],[.93,0xfff6e2]] as const).entries())lathe(k,c,0,0,z,[[r,0],[r,.026+i*.007],[0,.026+i*.007]],40)
 for(let i=0;i<8;i++){
  const long=i%2?.72:1.26,s=new T.Shape();s.moveTo(0,long);s.lineTo(.16,.16);s.lineTo(0,0);s.lineTo(-.16,.16);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false});g.rotateX(-Math.PI/2);k.put(g,i%2?copper:i?navy:0xd2503f,0,.055+(i%2?0:.004),z,{ry:i*Math.PI/4});g.dispose()
 }
 k.pole(gold,0,.085,z,.15,.03)
}
function sailorCap(head:T.Object3D){
 const k=joiner(929);lathe(k,navy,0,.42,0,[[.4,0],[.4,.13],[0,.13]],24);lathe(k,0xfffaf0,0,.54,0,[[.4,0],[.52,.06],[.5,.12],[.3,.16],[0,.17]],24);k.box(navy,0,.43,.42,.46,.04,.24,{rx:.3});k.ball(gold,0,.5,.41,.07);head.add(k.bake('sailor-cap'))
}
export function waitingHall():ShopScene{
 const {x,z,stands}=interior('harbour'),{scene,light}=shopRoom(887,look,x,z),root=group(scene),k=joiner(891),wall=-z
 const front=-3.5,top=counter(k,0,front,1.9,0x9c4f3d,0xf0d9a4)
 till(k,1.15,top,front-.42,0x5b8d9c)
 // Tickets in two colours, a brass bell and a stamp.
 for(const [i,c] of [plum,sea].entries())for(let j=0;j<5;j++)k.box(j%2?cream:c,-1.35+i*.42,top+.015+j*.016,front-.36,.32,.014,.18,{ry:.06*Math.sin(j*3)})
 lathe(k,gold,-.35,top,front-.3,[[0,0],[.15,0],[.15,.03],[.13,.05],[.1,.13],[0,.16]],16);k.ball(gold,-.35,top+.19,front-.3,.03)
 for(const [i,c] of [plum,sea].entries())k.box(c,(i?1:-1)*1.0,.6,front+.02,1.5,.5,.03)
 // The board's frame stands on the wall behind the counter.
 for(const y of [1.62,3.22])k.box(gold,0,y,wall+.1,4.8,.12,.18);for(const s of [-1,1])k.box(gold,s*2.34,2.42,wall+.1,.12,1.6,.18)
 for(const s of [-1,1]){
  // Brick pilasters, with a ring buoy on each.
  for(let j=0;j<13;j++)k.box(j%4===3?cream:[brick,0xc4614a,0xcb6650][j%3]!,s*3.4,.14+j*.25,wall+.12,.7,.24,.28,undefined,.03)
  const ring=new T.TorusGeometry(.3,.085,10,24);k.put(ring,0xfff6ea,s*3.4,2.05,wall+.33);ring.dispose();for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;k.box(0xd2503f,s*3.4+.3*Math.cos(a),2.05+.3*Math.sin(a),wall+.33,.2,.14,.2,{rz:a})}
 }
 runners(k,wall);compass(k,2.9)
 // The model of the ship on an oak stand.
 k.box(0x7b4a33,0,.3,.2,2.9,.6,1.05);k.box(gold,0,.62,.2,3,.05,1.15);k.box(sea,0,.67,.2,2.7,.05,.9)
 for(const s of stands)if(s.id==='bench')k.within(s.x,-.3,s.z-.12,{},()=>bench(k,0,0,0))
  else if(s.id==='plant')k.pot(0xb4573f,0x4d9450,0xffc55f,s.x,s.z,1.9)
  else if(s.id==='bags')k.within(s.x,-.3,s.z,{ry:Math.PI/2},()=>luggage(k,0,0))
 const gates=[seaGate(root,k,hallGates.park,wall,'꾸버랜드','#6c4584','#c75244'),seaGate(root,k,hallGates.lap,wall,'우리 섬 한 바퀴','#2a6f9a','#2f8f86')]
 root.add(k.bake('harbour-hall'))
 const ship=liner('hall-liner');ship.scale.setScalar(.076);ship.position.set(0,.75,.2);ship.rotation.y=Math.PI/2;root.add(ship)
 const box=new T.Mesh(new T.BoxGeometry(2.8,1.25,1),new T.MeshStandardMaterial({color:0xe4fbff,transparent:true,opacity:.13,roughness:.1,depthWrite:false}));box.position.set(0,1.28,.2);root.add(box)
 const board=sailingBoard(root,0,2.42,wall+.12);seaChart(root,x-.06,1.95,-.2)
 const keeper=animalFigure(root,'penguin');keeper.model.position.set(0,.24,-4.9);sailorCap(keeper.head);board()
 const noon=new T.Color(0xffffff),dusk=new T.Color(0x56659a),tone=new T.Color();let last=0
 return {scene,light(now){light(now);tone.copy(noon).lerp(dusk,nightfall(now,islandWeather()).night);for(const g of gates)g.tint(tone)},
  tick(t,visitor){const dt=Math.min(.1,Math.max(0,t-last));last=t;board();for(const g of gates)g.tick(dt,visitor);roomStaff(keeper,'ticket',t,visitor)}}
}
