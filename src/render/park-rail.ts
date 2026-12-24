import * as T from 'three'
import {batch,box,group,oval,shape} from './toys.ts'
import {railSite,railPose,railRadius,railDuration} from '../world/park-rail.ts'
const brass=0xf3bf69,green=0x277f76,red=0xae5653,cream=0xffebc6,wood=0x725047,rail=0x6f777d
export function scenicRail(scene:T.Scene){
 const station=group(scene,railSite.x,0,railSite.z);station.name='park-scenic-rail'
 const base=shape(station,new T.CylinderGeometry(7.35,7.35,.18,64),0xe1d1af,0,.08,0)
 base.receiveShadow=true
 for(const r of [railRadius-.49,railRadius+.49]){
  const ring=shape(station,new T.TorusGeometry(r,.065,7,80),rail,0,.38,0);ring.rotation.x=Math.PI/2
 }
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30
  box(station,wood,Math.sin(a)*railRadius,.25,Math.cos(a)*railRadius,1.42,.15,.19).rotation.y=Math.PI/2+a
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const x=Math.sin(a)*3.4,z=Math.cos(a)*3.4
  box(station,cream,x,.31,z,.43,.38,.43)
  oval(station,i%2?red:brass,x,.72,z,.36,.43,.36)
 }
 const depot=group(station,0,0,3.35)
 box(depot,cream,0,.91,0,3.05,1.46,1.55)
 box(depot,green,0,1.84,0,3.35,.37,1.86)
 box(depot,wood,0,.85,.79,1.14,1.16,.10)
 for(const s of [-1,1])box(depot,0x9ed3d7,s*1.04,1.16,.79,.48,.51,.09)
 batch(station)
 const train=group(scene);train.name='park-scenic-train'
 const carriage=group(train)
 box(carriage,red,0,.58,0,1.46,.34,2.83)
 box(carriage,wood,0,.83,-.5,1.42,.18,1.04)
 box(carriage,green,0,1.12,-.99,1.46,.65,.15)
 for(const s of [-1,1]){
  box(carriage,green,s*.68,.94,-.32,.12,.6,1.34)
  for(const z of [-.84,.75]){
   shape(carriage,new T.CylinderGeometry(.31,.31,.13,20),wood,s*.72,.37,z).rotation.z=Math.PI/2
   oval(carriage,brass,s*.79,.37,z,.045,.13,.13)
  }
 }
 shape(carriage,new T.CylinderGeometry(.42,.42,1.02,24),green,0,1.13,.68).rotation.x=Math.PI/2
 box(carriage,red,0,.91,1.37,1.4,.21,.13)
 shape(carriage,new T.CylinderGeometry(.15,.21,.48,18),wood,0,1.71,.94)
 oval(carriage,brass,0,1.28,1.22,.23,.18,.07)
 batch(carriage)
 const seat=group(train,0,.94,-.48)
 let active=false
 function tick(t:number){
  const p=railPose(active?t:0)
  train.position.set(p.x,.13,p.z);train.rotation.y=p.yaw
  return t>=railDuration
 }
 function camera(first:boolean,aspect:number,eye:T.Vector3,look:T.Vector3){
  const p=train.position
  if(first){
   eye.set(0,2.05,-.4).applyMatrix4(train.matrixWorld)
   look.set(0,1.77,7).applyMatrix4(train.matrixWorld)
  }else{
   look.copy(p);look.y=1.43
   const direction=new T.Vector3(0,2.8,-Math.max(7,4.4/aspect)).applyAxisAngle(new T.Vector3(0,1,0),train.rotation.y+.43)
   eye.copy(look).add(direction)
  }
 }
 return {seat,start(){active=true;tick(0)},stop(){active=false;tick(0)},tick,camera:(...args:Parameters<typeof camera>)=>{train.updateWorldMatrix(true,true);camera(...args)}}
}