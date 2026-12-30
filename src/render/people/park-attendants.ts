import {jobPose,type StaffJob} from '../staff/work-motions.ts'
import * as T from 'three'
import {batch,box,group,oval} from '../pets/toys.ts'
import {parkAttendants} from '../../world/park/park-social.ts'
import {parkEntry} from '../park/park-entry.ts'

// Uniformed toy staff on one shared silhouette, but every attraction dresses
// its crew differently: uniform, trim and one of five hats.
const looks=[
 {coat:0x177d75,trim:0xffca64,hat:'cap'},{coat:0xc2475a,trim:0xfff1c9,hat:'beret'},
 {coat:0x3d6fb3,trim:0xffd45e,hat:'boater'},{coat:0x7a55a8,trim:0xf7c6e0,hat:'beanie'},
 {coat:0xd98a2b,trim:0x2f4f5a,hat:'helmet'},{coat:0x2f8c5a,trim:0xffe7a8,hat:'ranger'}
] as const
function hat(body:T.Group,kind:typeof looks[number]['hat'],c:number,t:number){
 if(kind==='cap'){oval(body,c,0,1.71,0,.44,.15,.37);oval(body,t,0,1.665,0,.425,.05,.365);oval(body,c,0,1.67,.26,.36,.045,.19);box(body,t,0,1.73,.342,.12,.09,.035)}
 else if(kind==='beret'){oval(body,c,.06,1.73,-.02,.47,.12,.42);oval(body,t,.06,1.82,-.02,.05,.06,.05)}
 else if(kind==='boater'){oval(body,0xf3d27a,0,1.68,0,.55,.04,.48);oval(body,0xf3d27a,0,1.78,0,.33,.15,.3);box(body,c,0,1.72,0,.67,.05,.6)}
 else if(kind==='beanie'){oval(body,c,0,1.72,0,.43,.24,.38);box(body,t,0,1.6,0,.82,.08,.72);oval(body,t,0,1.97,0,.11,.11,.11)}
 else if(kind==='helmet'){oval(body,0xfff6e2,0,1.69,0,.46,.26,.41);box(body,c,0,1.6,0,.86,.05,.76);box(body,t,0,1.62,.38,.3,.12,.03)}
 else {oval(body,0x8a6a40,0,1.66,0,.6,.035,.52);oval(body,0x8a6a40,0,1.76,0,.33,.17,.3);box(body,c,0,1.7,0,.67,.05,.6)}
}
export function rideAttendants(scene:T.Scene){
 const people=parkAttendants.map(({site,x,z})=>{
  const entry=parkEntry(scene,site,x,z)
  const root=group(scene,x,.04,z)
  root.name='park-attendant-'+site
  const body=group(root),look=looks[site%looks.length]!,coat=look.coat,trim=look.trim
  oval(body,0x664737,0,1.44,-.035,.405,.405,.365)
  oval(body,0xffd6af,0,1.39,.07,.386,.37,.319)
  for(const side of [-1,1])oval(body,0xffd6af,side*.365,1.37,.04,.075,.10,.068)
  box(body,coat,0,.76,0,.59,.67,.38)
  box(body,0xfff3cf,0,1.04,.216,.32,.13,.055)
  box(body,0xd2a65a,0,.51,.21,.58,.072,.035)
  box(body,0x38515d,0,.51,.245,.115,.09,.028)
  for(const side of [-1,1])box(body,coat,side*.17,.68,.22,.16,.14,.028)
  box(body,0xffebba,.18,.91,.237,.12,.115,.045)
  box(body,0x6e4737,0,1.005,.249,.075,.145,.028)
  box(body,trim,0,.91,.202,.45,.12,.035)
  for(const s of [-1,1]){
   box(body,0x294654,s*.16,.26,0,.22,.43,.25)
   oval(body,0x304247,s*.16,.12,.084,.13,.12,.19)
   oval(body,0x453636,s*.13,1.43,.363,.038,.058,.018)
   oval(body,0xffffff,s*.13-.01,1.45,.377,.011,.016,.009)
   oval(body,0xe7a38d,s*.22,1.31,.335,.068,.036,.014)
  }
  oval(body,0x81472d,0,1.27,.367,.07,.024,.012)
  oval(body,0xffc397,0,1.36,.389,.045,.04,.025)
  hat(body,look.hat,coat,trim)
  batch(body)
  // Move the original hands onto shoulder pivots, at exactly the same resting
  // coordinates. The paddle replaces the right hand rather than duplicating it.
  const limbs=[-1,1].map(s=>{
   const limb=group(body,s*.36,1.02,.02);limb.name=s<0?'attendant-left-arm':'attendant-right-arm'
   box(limb,coat,0,-.11,0,.18,.28,.22)
   oval(limb,0xffd6af,s*.01,-.31,.06,.095,.13,.10);batch(limb);return limb
  })
  // A raised arm with a green 'all clear' paddle for the safety check.
  const arm=group(body,.36,1.02,.04),hand=group(arm);arm.name='attendant-check-paddle'
  box(hand,coat,0,-.16,0,.16,.36,.18)
  oval(hand,0xffd6af,0,-.37,0,.085)
  box(hand,0x7b5a3c,0,-.52,.02,.035,.32,.035)
  oval(hand,0x3fbf6a,0,-.75,.02,.17,.17,.03)
  oval(hand,0xffffff,0,-.75,.04,.07,.07,.01)
  arm.visible=false
  return {root,body,site,entry,arm,limbs}
 })
 return (time:number,p?:{x:number,z:number},active=(site:number)=>true,signal?:{site:number,k:number})=>{
  for(const {root,body,site,entry,arm,limbs} of people){
   entry.visible=root.visible=active(site)
   if(!root.visible)continue
   const near=p&&Math.hypot(p.x-root.position.x,p.z-root.position.z)<4
   root.rotation.y=near?Math.atan2(p!.x-root.position.x,p!.z-root.position.z):0
   body.rotation.z=near?.035*Math.sin(time*5):.012*Math.sin(time+site)
   body.position.y=near?.025*Math.sin(time*4)**2:0
   const k=signal?.site===site?signal.k:0
   const job:StaffJob=site===11?'cafe':site===15||site===8?'ticket':site===10?'exchange':site===4?'garage':site===12?'boats':'guide'
   const pose=jobPose(job,time,site*1.3)
   limbs[0]!.rotation.set(near?-.65-.13*Math.sin(time*4.6):pose.left*.55,0,near?-.52:pose.leftZ*.6)
   limbs[1]!.rotation.set(near?-.16:pose.right*.55,0,near?.12:pose.rightZ*.6)
   // Only one right arm is visible as the boarding check raises its signal.
   limbs[1]!.visible=k<=0;arm.visible=k>0
   arm.rotation.z=k*2.7+.08*Math.sin(time*7)*k
  }
 }
}
