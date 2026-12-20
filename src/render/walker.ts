import {petForms} from './pet-forms.ts'
import * as T from 'three'
import {batch,group,oval,shape} from './toys.ts'

import {portrait,type Kind} from './portrait.ts'
export function walker(scene:T.Scene,kind:Kind){
 const tiger=kind==='tiger',pink=kind==='pajamas',curl=kind==='curl',fox=kind==='wawa'
 const ink=0x352329,milk=0xfff9ee
 const fur=tiger?0xffbc39:pink?milk:curl?0xaaa4ab:0xf79d37
 const coat=pink?0xffadbd:fur
 const root=group(scene),body=group(root,0,.355),head=group(body,0,.39,.065)
 root.name=kind
 root.scale.setScalar(curl?.89:tiger?.96:.93)
 const blink=portrait(head,kind),shirt=group(body),tail=group(body,0,.01,-.23)
 const feet:T.Mesh[]=[],ears:T.Group[]=[]
 shape(shirt,petForms.belly,coat,0,0,0)
 oval(shirt,pink?0xffcad1:curl?fur:milk,0,-.028,.189,.248,.233,.126)
 if(tiger){
  for(let i=0;i<3;i++)oval(shirt,ink,0,.11-i*.088,-.27,.133-i*.018,.021,.022)
 }
 if(pink){
  for(const y of [-.085,.018])oval(shirt,ink,0,y,.315,.023)
 }
 for(const s of [-1,1]){
  const ear=group(head,s*(fox?.291:tiger?.326:.427),fox?.247:tiger?.262:.075,0)
  ears.push(ear)
  if(fox){
   shape(ear,petForms.prick,fur,0,0,0)
   shape(ear,petForms.prick,0xffb087,0,.04,.068,.62,.66,.59)
  }else if(tiger){
   oval(ear,fur,0,0,0,.134,.143,.104)
   oval(ear,0xff8874,0,.017,.053,.085,.092,.062)
  }else{
   shape(ear,petForms.flop,curl?0x928995:milk,s*.057,-.085,0,curl?1.34:1,curl?1.12:1,curl?1.4:1)
  }
  batch(ear)
  const foot=shape(root,petForms.paw,fur,s*.153,.103,.046)
  foot.name=s<0?'left':'right'
  feet.push(foot)
  oval(shirt,coat,s*.288,.005,.061,.095,.158,.108).rotation.z=s*.34
 }
 oval(tail,fur,0,.064,-.111,.092,.105,.19).rotation.x=.68
 oval(tail,fox?milk:tiger?ink:fur,0,.183,-.218,curl?.129:.092)
 batch(shirt);batch(tail)
 let phase=0,run=0
 return {root,move(t:number,distance:number,dt:number){
  phase+=distance*(curl?7.3:tiger?5.6:6.25)
  run=T.MathUtils.damp(run,Math.min(1,distance/Math.max(.001,dt*2)),18,dt)
  const step=Math.sin(phase)*run,bounce=Math.abs(step)
  feet.forEach((foot,i)=>{
   const stride=i?step:-step
   foot.position.y=.103+Math.max(0,stride)*.097
   foot.position.z=.046+(i?1:-1)*.136*Math.cos(phase)*run
  })
  body.position.y=.355+.009*Math.sin(3*t)+bounce*(pink?.086:.057)
  body.rotation.z=.078*step
  head.rotation.set(-.255+.043*bounce,.19*Math.sin(t*1.7)*(1-run),.054*Math.sin(t*2.2)-.04*step)
  blink(t)
  ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*((fox?-.5:tiger?-.15:.61)+bounce*(pink?.54:.17)+.042*Math.sin(4*t)))
  tail.rotation.y=.59*Math.sin(t*5+phase*.4)
 }}
}
