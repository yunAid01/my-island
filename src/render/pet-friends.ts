import * as T from 'three'
import {forms} from './forms.ts'
import {companion} from './companion.ts'
import {batch,group,oval,shape} from './toys.ts'
import type {PetKind} from '../world/companions.ts'

const ink=0x432f36,cream=0xfff4df
// A short, softly bevelled upright puppy ear, with a real back and edge.
const outline=new T.Shape()
outline.moveTo(-.13,-.02)
outline.quadraticCurveTo(-.20,.05,-.12,.21)
outline.quadraticCurveTo(-.02,.40,.033,.37)
outline.quadraticCurveTo(.15,.27,.168,.10)
outline.quadraticCurveTo(.18,-.02,.10,-.035)
outline.closePath()
const pointedEar=new T.ExtrudeGeometry(outline,{depth:.045,bevelEnabled:true,bevelSize:.034,bevelThickness:.027,bevelSegments:3,curveSegments:12})
pointedEar.translate(0,0,-.021)
const colors={
 tiger:{fur:0xf4b24b,body:0xedaa43,accent:0x4f7760,eye:.059},
 rose:{fur:0xfff6e9,body:0xec9daf,accent:0xffe1b9,eye:.069},
 cloud:{fur:0xb5b6c1,body:0xa3a6b6,accent:0x8fd3c3,eye:.049},
 amber:{fur:0xeaa257,body:0xffefd7,accent:0x7295ca,eye:.071},
}
export function petFriend(scene:T.Scene,kind:PetKind){
 if(kind==='boksl'||kind==='dragon')return companion(scene,kind==='dragon')
 const {fur,body:coat,accent,eye}=colors[kind]
 const root=group(scene)
 root.name='pet-'+kind
 const body=group(root,0,.38,0),trunk=group(body)
 const head=group(body,0,.53,.075),mask=group(head),eyes=group(head)
 const ears:T.Group[]=[],paws:T.Mesh[]=[],arms:T.Group[]=[]
 const tiger=kind==='tiger',rose=kind==='rose',cloud=kind==='cloud',amber=kind==='amber'

 // Plush-like body and head: rounded 3D volumes, not a billboard.
 oval(trunk,coat,0,0,0,.30,.35,.27)
 oval(trunk,tiger?cream:rose?0xf7bdc9:cloud?0xbec1c9:cream,0,-.01,.20,.20,.22,.09)
 oval(mask,fur,0,0,0,cloud?.51:.48,.42,.41)
 if(cloud){
  // Sculpted curls arranged along the silhouette; leave the face readable.
  for(let i=0;i<11;i++){
   const a=i*Math.PI*2/11
   oval(mask,i%3?fur:0xc0c1cb,.37*Math.cos(a),.33*Math.sin(a),-.055,.145,.143,.155)
  }
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.12,r=.105+.017*Math.sin(i*2.1)
   oval(mask,fur,x,.333+.042*Math.cos(i*1.72),.14+.029*Math.sin(i*1.4),r,.13,r+.025)
  }
 }
 for(const s of [-1,1]){
  const ear=group(head,s*(amber?.37:.39),amber?.25:.23,-.018)
  ear.name=s<0?'ear-left':'ear-right'
  ears.push(ear)
  if(amber){
   shape(ear,pointedEar,fur,0,0,0,1.02,.94,1).rotation.z=-s*.39
   shape(ear,pointedEar,0xe9b6a0,0,.027,.048,.62,.68,.29).rotation.z=-s*.39
  }else if(tiger){
   oval(ear,fur,0,.116,0,.151,.157,.109)
   oval(ear,0xcd855d,0,.124,.102,.081,.083,.04)
  }else{
   shape(ear,forms.ear,cloud?0xa4a7b6:0xf5e5d4,0,0,0,s*.36,.46,.63).rotation.z=s*.20
  }
  if(tiger||amber)oval(mask,cream,s*.19,-.139,.305,.274,.205,.167)
  if(rose)oval(mask,cream,s*.19,-.15,.32,.265,.20,.126)
  if(cloud)oval(mask,0xc0c1c9,s*.17,-.155,.31,.26,.17,.14)
  oval(eyes,ink,s*.18,.022,.383,eye,eye*1.14,eye*.67).rotation.y=s*.28
  oval(eyes,0xffffff,s*.18-.015,.047,.418,.021,.024,.013)
  oval(mask,cloud?0x9a788c:0xf1a489,s*.31,-.082,.328,.061,.032,.025).rotation.y=s*.6
  // Distinct brow tilt, avoiding exact 2D artwork markings.
  oval(mask,tiger?ink:cloud?0x8c8196:0x9f746b,s*.184,.146,.363,.057,.014,.017).rotation.z=-s*(tiger?.36:.13)
  if(tiger){
   for(let i=0;i<2;i++){
    const stripe=oval(mask,0x7f4939,s*(.365+i*.035),.075-i*.097,.263-i*.005,.076,.024,.029)
    stripe.rotation.set(0,s*.76,s*.28)
   }
  }
  const arm=group(body,s*.275,.08,.025)
  arm.name=s<0?'arm-left':'arm-right'
  oval(arm,rose?coat:fur,s*.025,-.125,.01,.096,.163,.102).rotation.z=s*.19
  oval(arm,rose?cream:fur,s*.036,-.224,.033,.09,.075,.087)
  arms.push(arm)
  const paw=oval(root,rose?coat:tiger?fur:cloud?0xaaaebd:cream,s*.155,.12,.045,.145,.12,.20)
  paw.name='paw-'+paws.length
  paws.push(paw)
  oval(trunk,accent,s*.07,.27,.13,.10,.07,.09)
 }
 if(tiger){
  for(let i=0;i<3;i++)oval(mask,0x7f4939,(i-1)*.115,.29+.035*i,.27-.020*i,.044,.085,.027).rotation.z=(i-1)*-.4
  oval(trunk,accent,-.14,.18,.25,.13,.08,.06).rotation.z=-.46
 }else if(amber){
  oval(mask,cream,-.022,.177,.37,.085,.19,.055).rotation.z=.16
  oval(trunk,accent,0,.19,.25,.17,.07,.048)
 }else if(rose){
  for(let i=0;i<3;i++)oval(trunk,0xf9e6c3,0,.12-i*.095,.287,.029,.029,.019)
  oval(trunk,0xf7cf77,-.13,.205,.25,.043)
 }else{
  oval(trunk,accent,0,.19,.232,.24,.10,.077)
  oval(trunk,accent,.125,.077,.27,.075,.16,.035).rotation.z=.33
 }
 oval(mask,cloud?0xcacbd1:cream,0,-.152,.402,.145,.092,.089)
 oval(mask,ink,0,-.069,.478,.054,.035,.025)
 const smile=new T.QuadraticBezierCurve3(new T.Vector3(-.074,-.155,.48),new T.Vector3(0,-.217,.508),new T.Vector3(.078,-.151,.48))
 shape(mask,new T.TubeGeometry(smile,12,.011,6,false),ink,0,0,0)

 const tail=group(body,0,-.06,-.20)
 tail.name='tail'
 if(tiger){
  const curve=new T.CubicBezierCurve3(new T.Vector3(0,0,0),new T.Vector3(0,.04,-.30),new T.Vector3(.17,.27,-.42),new T.Vector3(.12,.32,-.51))
  shape(tail,new T.TubeGeometry(curve,16,.062,9,false),fur,0,0,0)
  for(const u of [.35,.65,.92]){
   const p=curve.getPoint(u),stripe=oval(tail,0x7f4939,p.x,p.y,p.z,.073,.073,.061)
   stripe.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),curve.getTangent(u).normalize())
  }
 }else{
  oval(tail,fur,0,.08,-.14,.105,.13,.175).rotation.x=.62
  oval(tail,fur,0,.20,-.22,cloud?.13:.09,.12,.12)
 }
 batch(trunk);batch(mask)
 let phase=0
 function animate(t:number,distance=0){
  phase=(phase+distance*Math.PI/.32)%(Math.PI*2)
  const walk=distance>.0001?1:0
  const gait=cloud?.07:amber?.09:.11
  paws.forEach((paw,i)=>{
   const q=phase+i*Math.PI
   paw.position.y=.12+walk*gait*Math.max(0,Math.cos(q))
   paw.position.z=.045+walk*.105*Math.sin(q)
   paw.rotation.x=walk*.32*Math.sin(q)
   arms[i]!.rotation.x=-walk*.40*Math.sin(q)
  })
  body.position.y=.38+.013*Math.sin(t*2.8)+walk*.035*Math.abs(Math.sin(phase))
  body.rotation.z=walk*.038*Math.sin(phase)
  head.rotation.set(-.055+.025*Math.sin(t*2)+walk*.04*Math.sin(phase),walk?0:.15*Math.sin(t*1.25),.04*Math.sin(t*1.7))
  ears.forEach((ear,i)=>{
   ear.rotation.x=.08*Math.sin(t*3+i)+walk*.11*Math.sin(phase+i*.3)
   ear.rotation.z=(i?1:-1)*(.045*Math.sin(t*2)+walk*.08*Math.sin(phase-.5))
  })
  eyes.scale.y=(t+.3)%3.7<.105?.08:1
  tail.rotation.y=(tiger?.38:.53)*Math.sin(t*(cloud?3.5:5.5)+walk*phase*.3)
 }
 return {root,animate,idle:(t:number)=>animate(t,0)}
}
