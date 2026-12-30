import * as T from 'three'
import {carve} from '../parts/carvings.ts'
import {box,group,oval} from './toys.ts'

type TravelLook='acorn'|'star'
const gold=0xffd05c,light=0xffefa4
const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
const cuts=new Map<string,T.BufferGeometry>()

// Sew one set of coloured cross sections per pattern. The seam at the
// front stays open on the cape, allowing both forepaws to reach forward.
type Row=[height:number,width:number,depth:number,color:number]
function sew(parent:T.Object3D,name:string,rows:Row[],gap=0,tail=false){
 const key=tail?name+'-split':name
 let geo=cuts.get(key)
 if(!geo){
  const points:number[]=[],colors:number[]=[],indices:number[]=[]
  const n=72,closed=gap===0,stride=closed?n:n+1
  rows.forEach(([y,w,d,c],i)=>{
   const dye=new T.Color(c)
   for(let j=0;j<stride;j++){
    const vent=tail?.72:0
    const a=gap+(2*Math.PI-2*gap-2*vent)*j/n+(j>=n/2?2*vent:0)
    const rib=name==='acorn-cap'?Math.sin(a*18):0
    const fold=closed?0:Math.cos(a*8)*(.5-y)
    const scale=1+.017*rib+.072*fold
    points.push(w*Math.sin(a)*scale,y+.011*rib+.042*fold,d*Math.cos(a)*scale)
    colors.push(dye.r,dye.g,dye.b)
    const p=i*stride+j,q=i*stride+(j+1)%stride
    if(i&&j<n&&(!tail||j!==n/2-1))indices.push(p-stride,q-stride,p,p,q-stride,q)
   }
  })
  geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  cuts.set(key,geo)
 }
 const m=new T.Mesh(geo,cloth)
 m.name=name
 m.castShadow=m.receiveShadow=true
 parent.add(m)
 return m
}

export function travelHat(hood:T.Mesh,style:TravelLook){
 if(style==='acorn'){
  sew(hood,'acorn-cap',[
   [.219,.457,.375,0x70351e],[.232,.597,.55,0x74341b],[.265,.611,.561,0xbb6836],
   [.296,.592,.54,0xedaa5a],[.317,.559,.507,0x91502c],[.409,.45,.411,0xad5c2a],
   [.491,.326,.304,0xc67b39],[.544,.179,.155,0xa45125],[.553,.047,.048,0x72351f],
   [.627,.038,.037,0x8b5025],[.642,0,0,0xc4904e]
  ]).position.z=-.026
 }else{
  const pin=carve('spark',hood,gold,0,.334,.395,.115,.143,.033)
  pin.rotation.x=-.47
  for(const side of [-1,1]){
   const star=carve('spark',hood,light,side*.177,.33,.383,.05,.063,.023)
   star.rotation.set(-.53,side*.32,0)
  }
 }
}

// Both headpieces use the existing animated left and right hood joints.
export function travelTie(head:T.Group,style:TravelLook,side:number){
 const leaf=style==='acorn'
 const pivot=leaf?group(head,side*.025,.56,-.026):group(head,side*.548,.131,.157)
 pivot.name=style+'-ear'
 if(leaf){
  const sprout=group(pivot)
  sprout.scale.x=side
  sprout.rotation.z=side*(side<0?.12:-.21)
  carve('leaf',sprout,side<0?0x61aa54:0x89c850,.144,.084,0,.155,.081,.031)
  carve('streak',sprout,0xd1e586,.104,.066,.027,.117,.011,.009).rotation.z=.42
 }else{
  const tassel=group(pivot)
  tassel.rotation.z=side*.46
  oval(tassel,gold,0,0,0,.053)
  box(tassel,light,0,-.1,0,.024,.196,.025)
  carve('spark',tassel,gold,0,-.227,0,.09,.124,.041)
 }
 return pivot
}

export function travelTrim(body:T.Group,style:TravelLook,dragon:boolean){
 const trim=group(body)
 if(style==='acorn'){
  // A leather belt holds the daypack and its rolled picnic blanket.
  sew(trim,'acorn-trim',[
   [-.119,.422,.361,0x8b4125],[-.105,.431,.38,0xf4be63],
   [-.087,.437,.384,0x984b2d],[-.046,.44,.383,0x854328],[-.035,.423,.368,0xffcd80]
  ])
  box(trim,gold,0,-.075,.386,.123,.083,.028)
  const pack=group(trim,0,-.004,-.372)
  // The dragon's tail sweeps through the middle of its back. Clip a
  // shorter satchel to the belt behind the right wing instead.
  if(dragon){
   trim.scale.x=.367/.42
   pack.position.set(.378,-.055,-.191)
   pack.scale.setScalar(.56)
   pack.rotation.y=-1.04
  }
  box(pack,0xc47838,0,0,0,.448,.334,.205)
  box(pack,0xf5ab54,0,.061,-.103,.448,.152,.049)
  box(pack,0x774426,0,.008,-.135,.066,.138,.032)
  oval(pack,gold,0,-.016,-.15,.025)
  oval(pack,0xe87550,0,.165,-.012,.293,.082,.09)
 }else{
  sew(trim,'star-trim',[
   [-.196,.536,.527,0x6b4597],[-.183,.573,.57,gold],[-.16,.576,.568,light],
   [-.15,.57,.564,0x9064cb],[-.05,.547,.503,0x6857bc],[.082,.46,.41,0x4b4299],
   [.147,.377,.324,0x342771],[.174,.307,.274,0xaf91ef]
  ],.91,dragon)
  carve('spark',trim,gold,0,-.062,.375,.092,.108,.035)
 }
 return trim
}
