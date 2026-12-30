import type * as T from 'three'
import {resting} from '../wildlife/wildlife-reaction.ts'
import {pivot,pulse,gaze,sides,dark,cream,plantedLeg,type Part,type Pose} from '../wildlife/wild-joints.ts'

export function groundAnimal(root:T.Object3D,body:T.Object3D,kind:string,tint:number,part:Part):Pose{
 const lizard=kind.includes('도마뱀'),fox=kind.includes('여우'),fennec=kind==='사막여우'
 const head=pivot(body,0,lizard?.421:fox?.812:.844,lizard?.49:fox?.398:.28)
 if(lizard){
  part(body,'horse',tint,0,.282,0,.342,.194,.692)
  part(body,'horse',cream,0,.219,.017,.297,.144,.624)
  part(head,'mask',tint,0,0,0,.353,.239,.402)
  part(head,'muzzle',cream,0,-.106,.22,.286,.105,.21)
  for(const side of sides){
   part(head,'muzzle',tint,side*.228,.091,.19,.121,.127,.135)
   part(head,'muzzle',dark,side*.069,-.025,.406,.016,.014,.009)
  }
 }else{
  part(body,fox?'dune':'nut',tint,0,fox?.55:.481,0,fox?.359:.343,fox?.316:.431,fox?.604:.379)
  part(body,'nut',cream,0,fox?.561:.444,fox?.399:.226,.244,fox?.311:.327,.16)
  part(head,'mask',tint,0,0,0,fox?.441:.405,fox?.376:.403,.369)
  for(const s of sides){
   part(head,'muzzle',cream,s*.109,-.129,.293,.182,.116,.116)
   if(!fox)part(head,'muzzle',0xe2a96b,s*.29,-.118,.208,.088,.069,.057)
  }
  part(head,'muzzle',cream,0,-.088,.356,.135,.086,fox?.14:.09)
  part(head,'muzzle',dark,0,-.045,fox?.484:.437,.059,.042,.035)
 }
 const blink=gaze(part,head,lizard?.106:.042,lizard?.31:.327,lizard?.226:.17)
 const ears:T.Object3D[]=[],legs:Array<(height:number)=>void>=[]
 for(const s of sides){
  if(!lizard){
   const ear=pivot(head,s*.237,.238,.013)
   const size=fennec?.354:fox?.247:.152
   part(ear,'pinna',tint,0,.095,0,fennec?.168:.123,size,.101)
   part(ear,'pinna',0xffb59f,0,.116,.055,fennec?.112:.072,size*.71,.062)
   ears.push(ear)
  }
  if(fox||lizard){
   for(const rear of [true,false])legs.push(plantedLeg(root,part,tint,s,rear,lizard))
  }else{
   part(body,'haunch',tint,s*.244,.307,-.124,.185,.238,.298)
   part(root,'paw',tint,s*.214,.091,.107,.14,.091,.229)
   const wrist=pivot(body,s*.213,.536,.33)
   part(wrist,'shin',tint,0,-.023,.045,.083,.157,.092,-s*.49)
   part(wrist,'paw',cream,-s*.064,-.114,.121,.068,.07,.091)
   legs.push(scale=>{wrist.rotation.x=.55+(1-scale)*2})
  }
 }
 const tail=pivot(body,0,lizard?.235:fox?.514:.465,lizard?-.55:-.311)
 if(lizard){
  part(tail,'lash',tint,0,0,-.5,.136,.122,.594)
  for(let i=0;i<5;i++)part(body,'pinna',0xffab52,0,.496-.014*i,.259-i*.184,.06,.123-.011*i,.088)
 }else if(fox){
  part(tail,'brush',tint,.247,.115,-.365,.237,.456,.236,-.48)
  part(tail,'pinna',cream,.45,.48,-.425,.15,.204,.159,-.36)
 }else{
  part(tail,'coil',tint,.187,.298,-.278,.327,.672,.288,-.32)
  part(tail,'coil',cream,.187,.298,-.383,.157,.671,.255,-.32)
 }
 return (t:number,{near,side}=resting)=>{
  const sniff=pulse(t%5.37,2.18,.53)*(1-near)
  body.scale.y=1+.027*Math.sin(t*3.9)-.078*sniff
  for(const flex of legs)flex(body.scale.y)
  head.rotation.set(.286*sniff-.16*near,.245*Math.sin(t*1.46)+.51*side,.071*Math.sin(t*2.13))
  ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*(-.31-.22*pulse(t%4.85,3.12+i*.23,.31)+.2*near))
  tail.rotation.y=(fox?.588:lizard?.284:.366)*Math.sin(t*(fox?3.11:lizard?1.88:4.12)-.46)
  tail.rotation.z=lizard?0:.114*Math.sin(t*3.33)
  blink(t)
 }
}
