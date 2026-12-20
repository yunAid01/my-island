import * as T from 'three'
import {batch,group,oval,shape} from './toys.ts'

type Kind='tiger'|'pajamas'|'curl'|'wawa'
const pointed=new T.SphereGeometry(1,18,14)
const vertices=pointed.attributes.position!
for(let i=0;i<vertices.count;i++){
 const y=vertices.getY(i)
 vertices.setX(i,vertices.getX(i)*(1-.58*y))
 vertices.setZ(i,vertices.getZ(i)*(1-.41*y))
}
pointed.computeVertexNormals()

export function walker(scene:T.Scene,kind:Kind){
 const tiger=kind==='tiger',pink=kind==='pajamas',curl=kind==='curl',fox=kind==='wawa'
 const ink=0x352329,milk=0xfff9ee,rose=0xff9899
 const fur=tiger?0xffbc39:pink?milk:curl?0xb4afb5:0xf79d37
 const coat=pink?0xffadbd:fur
 const root=group(scene),body=group(root,0,.355),head=group(body,0,.39,.065)
 root.name=kind
 root.scale.setScalar(curl?.89:tiger?.96:.93)
 const mask=group(head),eyes=group(head),shirt=group(body),tail=group(body,0,.01,-.23)
 const feet:T.Mesh[]=[],ears:T.Group[]=[]
 oval(shirt,coat,0,0,0,.327,.314,.29)
 oval(shirt,pink?0xffcad1:curl?fur:milk,0,-.028,.189,.248,.233,.126)
 oval(mask,fur,0,0,0,.482,.406,.402)
 if(!pink&&!curl)oval(mask,milk,0,-.161,.067,.473,.244,.37)
 if(fox)shape(mask,pointed,milk,0,.04,.36,.114,.26,.055).rotation.x=-.38
 if(curl){
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7
   oval(mask,fur,.394*Math.cos(a),.314*Math.sin(a),0,.128,.125,.219)
  }
 }
 if(tiger){
  oval(mask,ink,0,.235,.332,.019,.098,.016).rotation.x=-.59
  for(let i=0;i<2;i++)oval(mask,ink,0,.203+i*.059,.35-i*.043,.093-i*.019,.017,.019)
  for(let i=0;i<3;i++)oval(shirt,ink,0,.11-i*.088,-.27,.133-i*.018,.021,.022)
 }
 if(pink){
  for(const y of [-.085,.018])oval(shirt,ink,0,y,.315,.023)
  oval(mask,rose,0,-.145,.45,.079,.038,.024)
 }
 for(const s of [-1,1]){
  const ear=group(head,s*(fox?.291:tiger?.326:.427),fox?.247:tiger?.262:.075,0)
  ears.push(ear)
  if(fox){
   shape(ear,pointed,fur,0,0,0,.16,.259,.127)
   shape(ear,pointed,0xffb087,0,.04,.069,.097,.177,.068)
  }else if(tiger){
   oval(ear,fur,0,0,0,.134,.143,.104)
   oval(ear,0xff8874,0,.017,.053,.085,.092,.062)
   for(let i=0;i<2;i++)oval(mask,ink,s*(.351+i*.05),-.144,.308-i*.058,.017,.058,.019).rotation.z=-s*.15
  }else{
   oval(ear,curl?0x928995:milk,s*.057,-.085,0,.107,.171,.125)
   if(curl)for(let i=0;i<3;i++)oval(ear,0x928995,s*(.06+.028*Math.sin(i*2)),-i*.08,0,.104,.096,.134)
  }
  batch(ear)
  const r=pink?.078:curl?.037:.057
  oval(eyes,ink,s*.18,.001,.372,r,r*1.13,.043)
  oval(eyes,0xffffff,s*.18-.015,r*.42,.408,r*.31)
  if(pink)oval(eyes,0xffffff,s*.18+.024,-.016,.414,.014)
  oval(mask,rose,s*.278,-.084,.328,.065,.032,.026).rotation.y=s*.64
  if(!fox)oval(mask,ink,s*.177,.11,.358,.054,.013,.015).rotation.z=s*(curl?.08:.3)
  oval(mask,curl?0xcac4c6:milk,s*.061,-.107,.379,.122,.084,.072)
  oval(mask,ink,s*.029,-.106,.454,.038,.011,.011).rotation.z=s*(fox?-.46:.37)
  const foot=oval(root,fur,s*.153,.103,.046,.126,.103,.154)
  foot.name=s<0?'left':'right'
  feet.push(foot)
  oval(shirt,coat,s*.288,.005,.061,.095,.158,.108).rotation.z=s*.34
 }
 oval(mask,ink,0,-.067,.451,.062,.039,.029)
 oval(tail,fur,0,.064,-.111,.092,.105,.19).rotation.x=.68
 oval(tail,fox?milk:tiger?ink:fur,0,.183,-.218,curl?.129:.092)
 batch(mask);batch(eyes);batch(shirt);batch(tail)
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
  head.rotation.set(-.19+.043*bounce,.19*Math.sin(t*1.7)*(1-run),.054*Math.sin(t*2.2)-.04*step)
  eyes.scale.y=1-.94*Math.max(0,1-Math.abs(t%3.4-2.6)*10)
  ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*((fox?-.5:tiger?-.15:.61)+bounce*(pink?.54:.17)+.042*Math.sin(4*t)))
  tail.rotation.y=.59*Math.sin(t*5+phase*.4)
 }}
}
