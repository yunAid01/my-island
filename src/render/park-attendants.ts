import * as T from 'three'
import {batch,box,group,oval} from './toys.ts'
import {parkAttendants} from '../world/park-social.ts'

// Uniformed toy staff, one lightweight reusable silhouette for every attraction.
export function rideAttendants(scene:T.Scene){
 const people=parkAttendants.map(({site,x,z})=>{
  const root=group(scene,x,.04,z)
  root.name='park-attendant-'+site
  const body=group(root)
  oval(body,0xffd6af,0,1.37,0,.39,.43,.35)
  box(body,0x177d75,0,.75,0,.59,.65,.38)
  box(body,0xffca64,0,.91,.202,.45,.12,.035)
  for(const s of [-1,1]){
   box(body,0x294654,s*.16,.26,0,.22,.43,.25)
   oval(body,0x304247,s*.16,.12,.084,.13,.12,.19)
   oval(body,0xffd6af,s*.36,.83,.07,.105,.22,.105)
   oval(body,0x453636,s*.13,1.41,.321,.038,.06,.025)
  }
  oval(body,0x81472d,0,1.25,.325,.07,.024,.015)
  oval(body,0x13756d,0,1.71,0,.44,.15,.37)
  oval(body,0x13756d,0,1.67,.26,.36,.045,.19)
  box(body,0xffd15c,0,1.73,.342,.12,.09,.035)
  batch(body)
  return {root,body,site}
 })
 return (time:number,p?:{x:number,z:number},active=(site:number)=>true)=>{
  for(const {root,body,site} of people){
   root.visible=active(site)
   if(!root.visible)continue
   const near=p&&Math.hypot(p.x-root.position.x,p.z-root.position.z)<4
   root.rotation.y=near?Math.atan2(p!.x-root.position.x,p!.z-root.position.z):0
   body.rotation.z=near?.035*Math.sin(time*5):.012*Math.sin(time+site)
   body.position.y=near?.025*Math.sin(time*4)**2:0
  }
 }
}
