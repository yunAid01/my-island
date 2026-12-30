import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {boardHouse} from '../../world/park/theme-park.ts'
import {group,shape} from '../pets/toys.ts'
import {cut,sides,cream,gold} from '../vehicles/transport.ts'
import {paint} from './island/paint.ts'

import {red,rose,teal,navy,blue,purple,mint,wood,sun,bar,gem,hoop,lathe,star,spire} from './park-craft.ts'
import {parkHorizon} from './park-horizon.ts'
import type {ParkMood} from '../../world/park/park-social.ts'
import {parkParade} from './park-parade.ts'
import {parkGardens} from './park-gardens.ts'

const {sin,cos,PI}=Math
// Four raised enamel letters spelling 꾸버랜드. Keeping the strokes in the mesh works on kiosks
// and headless devices that have no Korean font installed.
function nameplate(g:T.Group){
 const sign=group(g,0,5.38,.36)
 const outline:[number,number][]=[[-3.61,-.31],[-3.28,.16],[-3.32,.77],[-2.02,.93],[-1.53,1.177],[0,1.36],[1.53,1.177],[2.02,.93],[3.32,.77],[3.28,.16],[3.61,-.31],[3.21,-.92],[0,-.82],[-3.21,-.92]]
 cut(sign,gold,outline,.35,.071)
 cut(sign,red,outline,.124,.034,0,.01,.197).scale.set(.951,.857,1)
 for(let i=-8;i<=8;i++)gem(sign,cream,i*.371,.74+.327*cos(i*.298),.284,.08)
 for(const s of sides)star(sign,s*2.94,0,.311,.294)
 const glyphs=[
  [[-.218,.41,.329,.091],[-.099,.236,.091,.414],[.192,.41,.357,.091],[.327,.236,.092,.414],[0,-.128,.898,.098],[0,-.299,.103,.381]],
  [[-.344,.02,.083,.8],[.031,.02,.083,.8],[-.159,-.334,.448,.091],[-.159,.024,.448,.091],[.322,.013,.096,.972],[.199,.071,.226,.087]],
  [[-.156,.41,.487,.078],[.037,.281,.083,.304],[-.156,.155,.47,.083],[-.349,.03,.083,.306],[-.156,-.078,.471,.083],[.178,.184,.085,.665],[.373,.184,.084,.665],[.271,.198,.195,.077],[-.249,-.328,.094,.279],[.054,-.43,.687,.084]],
  [[0,.366,.678,.092],[-.309,.146,.098,.506],[0,-.06,.678,.092],[0,-.354,.889,.104]]
 ] as const
 for(const [i,glyph] of glyphs.entries()){
  const letter=group(sign,(i-1.5)*1.178,.013,.3)
  letter.scale.setScalar(1.24)
  for(const [x,y,w,h] of glyph)bar(letter,cream,x,y,0,w,h,.087)
 }
}
function entrance(scene:T.Scene){
 const arch=new T.Group(),towers:T.Mesh[]=[]
 for(const s of sides){
  const base=new T.Group(),tower=group(base,s*3.65,0,17.32)
  bar(tower,teal,0,.45,0,1.57,1.26,1.45)
  bar(tower,gold,0,1.09,0,1.69,.18,1.62)
  bar(tower,cream,0,2.91,0,1.29,3.72,1.28)
  for(const j of sides){
   bar(tower,red,j*.484,2.91,.656,.126,3.6,.121)
   bar(tower,red,.649,2.91,.48*j,.104,3.6,.123)
  }
  cut(tower,navy,[[-.32,0],[-.32,.718],[-.19,.979],[0,1.067],[.19,.979],[.32,.718],[.32,0]],.072,.023,0,2.46,.648)
  star(tower,0,2.934,.718,.224)
  bar(tower,teal,0,4.66,0,1.638,.449,1.63)
  spire(tower,0,4.83,0,1.19,s===1?rose:teal)
  towers.push(paint(base,s>0?'park-guardhouse-east':'park-guardhouse-west'))
 }
 const bridge=group(arch,0,0,17.32)
 const edge:[number,number][]=[[-3.61,5.95],[3.61,5.95],[3.61,3.11],[3.05,3.11],[2.66,3.69],[2.27,4.028],[1.53,4.302],[0,4.471],[-1.53,4.302],[-2.27,4.028],[-2.66,3.69],[-3.05,3.11],[-3.61,3.11]]
 cut(bridge,teal,edge,.584)
 for(let i=-7;i<=7;i++)gem(bridge,cream,i*.368,4.61-.639*(i/7)**2,.333,.086)
 nameplate(bridge)
 const gate=paint(arch,'park-entrance')
 scene.add(...towers,gate)
 return {towers,gate}
}

function die(g:T.Group,x:number,y:number,z:number,size:number,c:number){
 const dice=group(g,x,y,z)
 dice.scale.setScalar(size)
 dice.rotation.set(.2,.44,.32)
 shape(dice,new RoundedBoxGeometry(1,1,1,2,.105),c,0,0,0)
 for(let k=0;k<6;k++){
  const side=group(dice)
  if(k<4)side.rotation.y=k*PI/2
  else side.rotation.x=k===4?-PI/2:PI/2
  const n=[5,3,2,4,1,6][k]!
  function dot(u:number,v:number){
   shape(side,new T.CircleGeometry(.088,10),c===cream?red:cream,u*.257,v*.257,.501)
  }
  if(n%2)dot(0,0)
  if(n>1){dot(1,1);dot(-1,-1)}
  if(n>=4){dot(1,-1);dot(-1,1)}
  if(n===6){dot(1,0);dot(-1,0)}
 }
}

function pavilion(){
 const house=new T.Group(),base=group(house,boardHouse.x,0,boardHouse.z)
 lathe(base,wood,[[0,-.029],[1.736,-.029],[1.736,.147],[1.645,.21],[0,.21]],8)
 for(const x of sides)for(const z of sides){
  const post=group(base,x*1.07,0,z*1.07)
  bar(post,teal,0,1.4,0,.14,2.52,.14)
  for(const y of [.32,2.34])bar(post,gold,0,y,0,.201,.26,.2)
 }
 bar(base,navy,0,.572,0,.67,.797,.67)
 bar(base,gold,0,.922,0,1.57,.123,1.41)
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)
  bar(base,(i+j)%2?cream:red,(i-2)*.256,1.003,(j-2)*.252,.254,.059,.248)
 for(const s of sides){
  bar(base,teal,s*1.146,.409,0,.479,.415,1.396)
  bar(base,mint,s*1.146,.627,0,.578,.114,1.4)
  const pawn=group(base,s*.513,1.031,s*.245)
  lathe(pawn,s<0?purple:blue,[[0,0],[.15,0],[.156,.059],[.105,.107],[.066,.23],[0,.261]],10)
  gem(pawn,s<0?purple:blue,0,.295,0,.139)
 }
 die(base,.024,1.16,.45,.184,cream)
 for(let k=0;k<12;k++){
  const c=k%2?cream:teal,a=k*PI/6
  lathe(base,c,[[0,2.559],[1.996,2.559],[1.98,2.69],[.97,3.03],[.33,3.595],[0,3.61]],1,a,PI/6)
  const trim=group(base)
  trim.rotation.y=a+PI/12
  cut(trim,c,[[-.52,0],[.52,0],[.46,-.214],[.28,-.333],[0,-.368],[-.28,-.333],[-.46,-.214]],.061,.01,0,2.61,1.906)
  gem(trim,sun,0,2.34,1.957,.076)
 }
 die(base,-.289,3.865,0,.842,red)
 die(base,.395,3.64,.055,.513,cream)
 return paint(house,'park-board-house')
}

function balloon(scene:T.Scene,c:number){
 const shell=new T.Group()
 for(let j=0;j<12;j++){
  lathe(shell,j%2?c:cream,[[.53,.9],[.92,1.47],[1.78,2.62],[2.092,3.68],[2.043,4.29],[1.77,4.945],[1.178,5.412],[.663,5.696],[0,5.762]],3,j*PI/6,PI/6)
 }
 lathe(shell,gold,[[.489,.786],[.584,.799],[.584,1.055],[.478,1.055]],12)
 for(const x of sides)for(const z of sides)bar(shell,wood,x*.348,.265,z*.348,.036,1.11,.036)
 lathe(shell,wood,[[.571,-.93],[.617,-.285],[.567,-.254]],8)
 for(const y of [-.894,-.53,-.265])hoop(shell,gold,0,y,0,.59,.049).rotation.x=PI/2
 star(shell,0,-.594,.603,.225)
 const m=paint(shell,'park-airship')
 m.castShadow=false
 scene.add(m)
 return m
}
export function fairground(scene:T.Scene){
 const {gate,towers}=entrance(scene),parade=parkParade(scene),gardens=parkGardens(scene)
 const house=pavilion(),horizon=parkHorizon(scene)
 scene.add(house)
 scene.fog=new T.Fog(0xaee7e6,72,137)
 const balloons=[rose,teal,purple,sun].map(c=>balloon(scene,c))
 return {hosts:parade.positions,tick(t:number,shore:number,walking?:{x:number,z:number},socialTime=t,talk=-1,mood:ParkMood='greet',age=0){
  // Hide only the foreground set piece that the walking camera would cut
  // through. On the coaster the entire skyline stays visible.
  towers.forEach((tower,i)=>{
   tower.visible=!walking||Math.abs(walking.x-(i?3.65:-3.65))>1.78||walking.z<5.34
  })
  house.visible=!walking||walking.z>boardHouse.z||Math.abs(walking.x-boardHouse.x)>2.35
  parade(socialTime,walking,talk,mood,age)
  horizon(t)
  gardens(t,!!walking&&walking.z< -28&&Math.abs(walking.x)<7.42)
  gate.visible=shore<.54
  balloons.forEach((b,i)=>{
   const s=i%2?1:-1
   b.position.set(s*(i<2?25:72)+5*sin(t*.175+i),10.36+i*1.18+1.33*cos(t*.64+i),i<2?-77:-21)
   b.rotation.z=.069*sin(t*.812+i)
  })
 }}
}
