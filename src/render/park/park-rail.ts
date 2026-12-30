import * as T from 'three'
import {group,oval,shape} from '../pets/toys.ts'
import {railSite,railPose,railRadius,railDuration} from '../../world/park/park-rail.ts'
import {arch,block,cylinder,fancyWindow,gable,ring,stars} from './park-atelier.ts'
import {paint} from './island/paint.ts'
import {cut} from '../vehicles/transport.ts'

const brass=0xe6b563,green=0x297c71,mint=0x95c9ac,red=0xb75957,cream=0xffebc6,wood=0x754a3d,rail=0x66737c,navy=0x374b58
const stone=0xb7ad90
function disk(p:T.Group,c:number,r:number,y:number,h:number){return shape(p,new T.CylinderGeometry(r,r,h,72),c,0,y,0)}
function flower(p:T.Group,x:number,z:number,i:number){
 const g=group(p,x,.35,z)
 for(let k=0;k<5;k++){
  const a=k*Math.PI*2/5,r=.09
  oval(g,i%3===0?red:i%3===1?0xffd287:0xf2b6cc,r*Math.cos(a),0,r*Math.sin(a),.085,.055,.085)
 }
 oval(g,brass,0,.04,0,.055,.045,.055)
}
function railLandscape(station:T.Group){
 disk(station,stone,7.34,.035,.17)
 disk(station,0xb6ce91,6.98,.132,.034)
 const ballast=shape(station,new T.RingGeometry(4.72,6.68,84),0xa79887,0,.157,0)
 ballast.rotation.x=-Math.PI/2
 for(let i=0;i<84;i++){
  const phi=i*Math.PI/42
  const x=Math.sin(phi),z=Math.cos(phi)
  for(const rr of [4.67,6.73,7.12]){
   const tile=block(station,[0xd2b998,0xe8d2ad,0xcfba98][(i+(rr===4.67?1:0))%3]!,x*rr,.185,z*rr,.24,.07,rr*Math.PI/42-.013)
   tile.rotation.y=phi+Math.PI/2
  }
 }
 for(const r of [railRadius-.49,railRadius+.49]){
  const railMesh=shape(station,new T.TorusGeometry(r,.052,8,120),rail,0,.375,0)
  railMesh.rotation.x=Math.PI/2
  ring(station,0xbbc2c4,0,.39,0,r,.027).rotation.x=Math.PI/2
 }
 // Wood sleepers with metal plates and fixings, leaving a legible railway.
 for(let i=0;i<64;i++){
  const a=i*Math.PI/32,s=Math.sin(a),c=Math.cos(a)
  const x=s*railRadius,z=c*railRadius
  block(station,[0x977059,0x87614e,0xa17b5c][i%3]!,x,.241,z,1.6,.13,.215).rotation.y=Math.PI/2+a
  for(const edge of [-1,1]){
   const r=railRadius+edge*.49
   block(station,navy,s*r,.312,c*r,.22,.046,.17).rotation.y=a
  }
 }
 // A circular infield garden, not scattered balls: beds, hedge and small lamps.
 disk(station,0xa3bf82,4.42,.166,.062)
 for(let i=0;i<28;i++){
  const a=i*Math.PI/14,x=Math.sin(a)*3.93,z=Math.cos(a)*3.93
  if(z>2.4&&Math.abs(x)<2)continue
  const hedge=oval(station,i%3===0?0x649579:0x79a47a,x,.41,z,.4,.36,.38)
  hedge.rotation.y=a
  flower(station,Math.sin(a)*3.47,Math.cos(a)*3.47,i)
 }
 const garden=group(station,0,0,-1.4)
 cylinder(garden,stone,0,.24,0,1.58,.18)
 cylinder(garden,0xa57750,0,.34,0,1.36,.18)
 cylinder(garden,0x6d8362,0,.435,0,1.2,.08)
 for(let i=0;i<14;i++){
  const a=i*Math.PI/7
  flower(station,Math.cos(a)*1.08,Math.sin(a)*1.08-1.4,i)
 }
 cylinder(garden,wood,0,.79,0,.16,.65)
 for(let i=0;i<5;i++){
  const a=i*2.4
  oval(garden,i%2?0x75a184:0x87b38c,.36*Math.cos(a),1.24+i*.055,.36*Math.sin(a),.43,.56,.42)
 }
 for(const s of [-1,1])for(const z of [-2.8,.4]){
  const p=group(station,s*2.75,0,z)
  cylinder(p,stone,0,.24,0,.22,.16)
  cylinder(p,green,0,.81,0,.045,1.1)
  cylinder(p,wood,0,1.36,0,.16,.08)
  cylinder(p,cream,0,1.49,0,.125,.20)
  shape(p,new T.ConeGeometry(.19,.22,8),green,0,1.68,0)
 }
}
function depot(station:T.Group){
 const d=group(station,0,0,3.10)
 block(d,stone,0,.26,0,3.5,.25,1.78)
 block(d,cream,0,1.1,0,3.2,1.48,1.52)
 block(d,wood,0,.61,.78,3.24,.095,.1)
 for(const s of [-1,1]){
  block(d,wood,s*1.55,1.16,.79,.12,1.42,.135)
  fancyWindow(d,wood,brass,0x91c1be,s*1.02,.84,.8,.61,.8)
  const side=group(d,s*1.61,0,0);side.rotation.y=s*Math.PI/2
  fancyWindow(side,wood,brass,0x91c1be,0,.8,.037,.67,.82)
 }
 arch(d,wood,0,.33,.82,.89,1.35,.13)
 arch(d,green,0,.38,.91,.71,1.25,.08)
 ring(d,brass,.2,.98,.969,.043,.012)
 block(d,red,0,1.93,0,3.44,.19,1.7)
 const roof=group(d);roof.rotation.y=Math.PI/2
 gable(roof,green,wood,1.92,3.62,2.01,.76)
 cut(roof,cream,[[-.84,2.02],[.84,2.02],[0,2.7]],.13,.018,0,0,1.58)
 block(d,wood,0,1.845,.88,1.64,.32,.15)
 stars(d,brass,0,1.845,.973,.12)
 for(const s of [-1,1]){
  block(d,stone,s*1.06,.41,.94,.51,.27,.38)
  oval(d,mint,s*1.06,.62,.94,.24,.19,.21)
 }
}
function wheelModel(){
 const wheel=new T.Group()
 // Wheel is built around local X. Rims, hub and inset spokes read clearly from outside.
 cylinder(wheel,navy,0,0,0,.327,.13).rotation.z=Math.PI/2
 ring(wheel,0x6b7479,.089,0,0,.292,.044).rotation.y=Math.PI/2
 ring(wheel,brass,.126,0,0,.219,.045).rotation.y=Math.PI/2
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  block(wheel,red,.101,Math.cos(a)*.12,Math.sin(a)*.12,.049,.23,.045).rotation.x=a
 }
 cylinder(wheel,brass,.137,0,0,.098,.068).rotation.z=Math.PI/2
 return paint(wheel,'scenic-spoked-wheel')
}
function locomotive(){
 const g=new T.Group()
 block(g,navy,0,.51,0,1.5,.23,2.92)
 block(g,red,0,.67,0,1.56,.17,2.89)
 for(const s of [-1,1]){
  block(g,brass,s*.766,.71,.02,.045,.08,2.73)
  block(g,wood,s*.82,.59,-.51,.132,.076,1.17)
  // Open rear driver/passenger bench so first-person sightline stays clear.
  block(g,green,s*.675,1.01,-.42,.11,.55,1.33)
  block(g,brass,s*.676,1.26,-.41,.14,.046,1.35)
  for(const z of [-1.09,.19])cylinder(g,brass,s*.674,1.125,z,.039,.31)
  block(g,cream,s*.735,.98,-.44,.04,.17,.77)
  stars(group(g,s*.762,1.0,-.43),brass,0,0,0,.073)
 }
 block(g,wood,0,.81,-.54,1.27,.14,1.04)
 block(g,red,0,.92,-.52,1.22,.135,1.0)
 block(g,red,0,1.18,-1.03,1.36,.5,.18).rotation.x=-.12
 block(g,brass,0,1.425,-1.065,1.4,.075,.19)
 // Riveted boiler with three brass jacket bands, smokebox door and tall flared stack.
 shape(g,new T.CylinderGeometry(.47,.47,1.1,32),green,0,1.18,.70).rotation.x=Math.PI/2
 shape(g,new T.CylinderGeometry(.39,.44,.35,24),navy,0,1.18,1.25).rotation.x=Math.PI/2
 for(const z of [.17,.70,1.09])ring(g,brass,0,1.18,z,.465,.028)
 ring(g,brass,0,1.18,1.438,.355,.04)
 cylinder(g,navy,0,1.18,1.445,.307,.055).rotation.x=Math.PI/2
 cylinder(g,brass,0,1.18,1.49,.062,.08).rotation.x=Math.PI/2
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9
  oval(g,brass,.315*Math.cos(a),1.18+.315*Math.sin(a),1.48,.022,.02,.019)
 }
 cylinder(g,navy,0,1.73,1.05,.145,.38)
 shape(g,new T.CylinderGeometry(.245,.145,.18,20),navy,0,1.98,1.05)
 cylinder(g,brass,0,2.075,1.05,.24,.042)
 cylinder(g,ink(),0,2.102,1.05,.175,.025)
 cylinder(g,brass,0,1.66,.44,.13,.19)
 oval(g,brass,0,1.77,.44,.145,.081,.145)
 // Lantern on the smokebox face and a sloping cowcatcher with upright slats.
 cylinder(g,navy,0,1.58,1.439,.154,.19).rotation.x=Math.PI/2
 cylinder(g,cream,0,1.58,1.547,.118,.058).rotation.x=Math.PI/2
 block(g,navy,0,.44,1.46,1.52,.15,.2)
 for(let i=-4;i<=4;i++){
  const s=i*.155
  const beam=block(g,brass,s,.355,1.56,.071,.43,.087)
  beam.rotation.x=.61
 }
 block(g,red,0,.223,1.66,1.51,.074,.13)
 return g
}
function ink(){return 0x26313c}
export function scenicRail(scene:T.Scene){
 const station=group(scene,railSite.x,0,railSite.z);station.name='park-scenic-rail'
 const scenery=new T.Group();railLandscape(scenery);depot(scenery)
 station.add(paint(scenery,'scenic-rail-garden-station'))
 const train=group(scene);train.name='park-scenic-train'
 const shell=paint(locomotive(),'scenic-steam-locomotive')
 train.add(shell)
 const wheels:T.Group[]=[]
 const mesh=wheelModel()
 for(const s of [-1,1])for(const z of [-.87,.76]){
  const socket=group(train,s*.704,.395,z);socket.rotation.y=s===1?0:Math.PI
  const wheel=group(socket);wheel.add(mesh.clone());wheels.push(wheel)
 }
 const seat=group(train,0,.94,-.48)
 let active=false
 function tick(t:number){
  const p=railPose(active?t:0)
  train.position.set(p.x,.13,p.z);train.rotation.y=p.yaw
  const radians=(p.yaw-Math.PI/2)*railRadius/.327
  wheels.forEach((w,i)=>w.rotation.x=radians*(i<2?-1:1))
  return t>=railDuration
 }
 function camera(first:boolean,aspect:number,eye:T.Vector3,look:T.Vector3){
  const p=train.position
  if(first){
   eye.set(0,2.13,-.4).applyMatrix4(train.matrixWorld)
   look.set(0,1.89,7).applyMatrix4(train.matrixWorld)
  }else{
   look.copy(p);look.y=1.43
   const direction=new T.Vector3(0,2.8,-Math.max(7,4.4/aspect)).applyAxisAngle(new T.Vector3(0,1,0),train.rotation.y+.43)
   eye.copy(look).add(direction)
  }
 }
 tick(0)
 return {seat,start(){active=true;tick(0)},stop(){active=false;tick(0)},tick,camera:(...args:Parameters<typeof camera>)=>{train.updateWorldMatrix(true,true);camera(...args)}}
}
