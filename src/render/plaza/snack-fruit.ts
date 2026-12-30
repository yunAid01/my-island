import * as T from 'three'
import type {FruitKind} from '../../world/plaza/snack.ts'
import {group,shape} from '../pets/toys.ts'

const ease=T.MathUtils.smoothstep
const colours={
 apple:[0xc41029,0xff5730,0xffecac],
 orange:[0xef6309,0xffb81a,0xffda69],
 peach:[0xff536f,0xffd299,0xffedbc],
 pear:[0xd3a036,0xf6e07c,0xfff6d2],
 cherry:[0xa50d2a,0xf0384a,0xff9a86],
 persimmon:[0xe2550c,0xff9a38,0xffc05e],
 lemon:[0xeab90e,0xfff06a,0xfff6b8],
 plum:[0x45206c,0x9a58bc,0xf2b968]
} as const
// Half width and height, how far the shoulders draw in, and pointed ends.
const builds={pear:[.196,.215,.42,0],cherry:[.165,.158,0,0],persimmon:[.206,.142,.05,0],lemon:[.166,.176,0,.05],plum:[.172,.192,.06,0]} as const
const biteAxis=new T.Vector3(-.77,.53,.35).normalize()
const side=new T.Vector3(0,1,0).cross(biteAxis).normalize()
const up=biteAxis.clone().cross(side)
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.53})
const cache=new Map<FruitKind,[T.BufferGeometry,T.BufferGeometry]>()

// Polar rings around the bite keep the scallops, exposed pulp and unbroken
// skin on one continuous surface. The far side retains its original silhouette.
function profile(kind:FruitKind,bitten:boolean){
 const points:number[]=[],coloursOut:number[]=[],indices:number[]=[]
 const [red,light,pulp]=colours[kind].map(n=>new T.Color(n)) as [T.Color,T.Color,T.Color]
 const shade=new T.Color(),v=new T.Vector3()
 const rows=28,cols=40
 for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
  const a=2*Math.PI*i/cols,edge=.764+.044*Math.cos(7*a)
  const b=j<=8?edge*j/8:edge+(Math.PI-edge)*(j-8)/(rows-8)
  v.copy(biteAxis).multiplyScalar(Math.cos(b))
  v.addScaledVector(side,Math.sin(b)*Math.cos(a)).addScaledVector(up,Math.sin(b)*Math.sin(a))
  const {x,y,z}=v,lon=Math.atan2(x,z)
  const lobe=Math.cos(5*lon)*(1-y*y)
  if(kind==='apple'){
   const r=.192*(1+.092*y+.033*lobe)
   v.set(x*r,y*.19-.046*Math.max(0,y)**15+.024*Math.max(0,-y)**12,z*r)
   shade.copy(red).lerp(light,.36+.26*y+.14*lobe+.17*x)
  }else if(kind==='orange'||kind==='persimmon'){
   const r=.184+.003*Math.cos(10*lon)*(1-y*y)
   v.set(x*r,y*.16-.017*y**13,z*r)
   shade.copy(red).lerp(light,.52+.35*y+.11*Math.cos(10*lon))
  }else if(kind in builds){
   const [wide,tall,neck,tip]=builds[kind as keyof typeof builds]
   const r=wide*(1-neck*ease(y,-.25,.75))
   v.set(x*r,y*tall+tip*Math.sign(y)*Math.abs(y)**9,z*r)
   shade.copy(red).lerp(light,.45+.3*y+.2*x)
  }else{
   const seam=Math.exp(-x*x*63)
   const r=.188*(1+.125*y)
   v.set(x*r,y*.194-.038*Math.max(0,y)**9*seam,z*r*(1-.119*seam))
   shade.copy(red).lerp(light,.5-.32*y+.17*x-.12*seam)
  }
  if(bitten&&j<8){
   const u=j/8
   v.addScaledVector(biteAxis,-.111*(1-u*u))
   shade.copy(pulp).lerp(light,.24*u*u+.1*Math.cos(a*7)*u)
  }
  points.push(v.x,v.y,v.z)
  coloursOut.push(shade.r,shade.g,shade.b)
  if(j===rows)continue
  const p=j*cols+i,q=j*cols+(i+1)%cols
  if(j)indices.push(p,p+cols,q)
  if(j<rows-1)indices.push(q,p+cols,q+cols)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(coloursOut,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
const stalk=new T.TubeGeometry(new T.QuadraticBezierCurve3(
 new T.Vector3(),new T.Vector3(.008,.054,0),new T.Vector3(-.023,.095,.011)
),7,.012,6)
const leaf=new T.Shape()
leaf.moveTo(0,0);leaf.quadraticCurveTo(.046,.094,.151,.053);leaf.quadraticCurveTo(.097,-.023,0,0)
const blade=new T.ExtrudeGeometry(leaf,{depth:.003,bevelSegments:2,bevelSize:.005,bevelThickness:.004})
const juice=new T.OctahedronGeometry(1,1)
export function fruitModel(root:T.Group,kind:FruitKind){
 let pair=cache.get(kind)
 if(!pair){
  pair=[profile(kind,false),profile(kind,true)]
  cache.set(kind,pair)
 }
 const [whole,bitten]=pair
 const fruit=new T.Mesh(whole,skin)
 fruit.name='orchard-fruit'
 fruit.castShadow=fruit.receiveShadow=true;root.add(fruit)
 if(kind==='orange'){
  for(let i=0;i<5;i++)shape(root,blade,0x538331,0,kind==='orange'?.148:.138,0,.35,.43,1).rotation.set(-1.72,0,i*1.257)
 }else{
  shape(root,stalk,0x733720,0,.132,0)
  shape(root,blade,0x509d38,-.004,.199,.005,1,1,1).rotation.x=-.43
  shape(root,blade,0x9fca42,.001,.201,.01,.95,.21,.52).rotation.z=.31
 }
 const drops=[-1,1,2].map(()=>shape(root,juice,colours[kind][2],0,0,0))
 return (t:number)=>{
  fruit.geometry=t<1.53?whole:bitten
  drops.forEach((drop,i)=>{
   const u=ease(t,1.54,1.93+.072*i),pulse=.023*Math.sin(u*Math.PI)
   drop.visible=u>0&&u<1
   drop.position.set(-.103-.229*u,.102+.22*u-.38*u*u,.067+.169*u*(i-1))
   drop.scale.set(pulse,pulse*1.4,pulse)
   drop.rotation.z=2.5*u+i
  })
 }
}

const star=new T.Shape()
star.moveTo(0,1);star.quadraticCurveTo(.105,.14,.81,0);star.quadraticCurveTo(.105,-.14,0,-1)
star.quadraticCurveTo(-.105,-.14,-.81,0);star.quadraticCurveTo(-.105,.14,0,1)
const flash=new T.ExtrudeGeometry(star,{depth:.11,bevelThickness:.042,bevelSize:.04,bevelSegments:2})
const gleam=new T.MeshBasicMaterial({color:0xffdc53})
export function fruitReaction(parent:T.Group){
 const root=group(parent)
 root.name='fruit-sparkles';root.visible=false
 const stars=[-1,1,1].map(s=>{
  const light=new T.Mesh(flash,gleam)
  root.add(light)
  return {s,light}
 })
 return (t:number)=>{
  root.visible=t>1.88&&t<2.96
  if(!root.visible)return
  stars.forEach(({s,light},i)=>{
   const u=ease(t,1.88+i*.112,2.73+i*.112)
   light.position.set(s*(.83+u*.24),1.42+.36*u+(i===2?-.243:.045),.44)
   light.rotation.z=s*(.4-u)
   light.scale.setScalar((i===2?.078:.128)*Math.sin(Math.PI*u))
  })
 }
}
