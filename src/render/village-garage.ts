import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {garageCenter} from '../world/village-garage.ts'
import type {Vehicle} from '../world/garage.ts'
import {span,rise} from '../world/journey.ts'
import {landVehicle} from './land-vehicles.ts'
import {kingDragon} from './king-dragon.ts'
import {group,shape} from './toys.ts'
import {cut,sides} from './transport.ts'

const ink=0x243748,iron=0x48606b,teal=0x177477,mint=0x60c2ae,cream=0xffefc4
const brick=0xb75136,clay=0xd8794e,berry=0xc73240,brass=0xffb739,snow=0xfffcf2
const flat=new T.BoxGeometry(),edge=new RoundedBoxGeometry(1,1,1,1,.09)
const gem=new T.IcosahedronGeometry(1,1)
const hoop=new T.TorusGeometry(1,.17,8,32)
const pi=Math.PI
function block(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,Math.min(w,h,d)<.09?flat:edge,c,x,y,z,w,h,d)
}
function wire(g:T.Group,c:number,r:number,path:number[][]){
 const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
 shape(g,new T.TubeGeometry(line,24,r,7),c,0,0,0)
}
// Bake stationary painted parts by finish, keeping the shutters and vehicle rig independent.
function painted(g:T.Group,name:string,lit=false){
 const parts:T.BufferGeometry[]=[]
 g.updateMatrixWorld()
 g.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
  geo.applyMatrix4(obj.matrixWorld)
  geo.deleteAttribute('uv')
  const rgb=new Float32Array(geo.getAttribute('position').count*3)
  for(let i=0;i<rgb.length;i+=3)obj.material.color.toArray(rgb,i)
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(geo)
 })
 const mat=lit?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.68})
 const mesh=new T.Mesh(mergeGeometries(parts),mat)
 mesh.name=name
 mesh.castShadow=mesh.receiveShadow=!lit
 return mesh
}

// Rolled eaves with short lengths of snow clinging to the copper seams.
function roof(g:T.Group,lights:T.Group){
 const y=(x:number)=>4.53-.086*x*x
 const cap=Array.from({length:25},(_,i):[number,number]=>[(i-12)*.3,y((i-12)*.3)])
 cut(g,teal,[[-3.6,2.77],...cap,[3.6,2.77]],3.77,.046,0,0,-.12)
 for(let i=0;i<24;i++){
  const [a,u]=cap[i]!,[b,v]=cap[i+1]!
  const tile=group(g,(a+b)/2,(u+v)/2,0)
  tile.rotation.z=Math.atan2(v-u,b-a)
  const w=Math.hypot(b-a,v-u)+.022
  block(tile,i%2?teal:0x26898b,0,0,0,w,.169,4.34)
  if(i%3===0)block(tile,brass,-w/2,.085,0,.062,.063,4.395)
  block(tile,snow,0,.156,-.066,w+.029,.164+.029*Math.sin(i*2.6),4.08+.184*Math.cos(i))
  block(tile,cream,0,-.022,2.183,w,.164,.087)
 }
 // Two courses of mismatched brickwork frame the deep service bay.
 for(const s of sides){
  block(g,brick,3*s,1.52,0,1.12,3.027,3.94)
  block(g,ink,2.425*s,1.51,1.674,.186,3,.4)
  for(let i=0;i<11;i++){
   const h=.37+i*.254
   const joint=i%2?.33:.68
   for(const [a,b] of [[0,joint],[joint,1]] as const)
    block(g,(i+(a?1:0))%3?clay:0xc7623e,s*(2.526+(a+b)*.504),h,1.986,b-a-.021,.225,.059)
   for(let k=0;k<5;k++)
    block(g,(i+k)%3?clay:brick,3.562*s,h,-1.574+k*.79,.07,.226,.76)
  }
  const window=group(g,3.613*s,1.805,-.227)
  window.rotation.y=s*pi/2
  block(window,ink,0,0,0,2.28,1.47,.101)
  for(const i of [-1,0,1])for(const j of sides)
   block(window,i===0?0xffd998:0x98d8da,i*.66,j*.31,.064,.591,.555,.06)
  block(window,cream,0,-.737,.081,2.38,.122,.172)
  block(g,brass,s*2.932,2.594,2.134,.08,.357,.35)
  block(lights,0xffe992,s*2.932,2.51,2.225,.249,.367,.218)
  for(const j of sides)block(g,ink,2.932*s,2.51+j*.212,2.216,.373,.084,.328)
 }
 const cable=Array.from({length:19},(_,i)=>{
  const x=(i-9)*.36
  return [x,y(x)-.151,2.18]
 })
 wire(g,ink,.023,cable)
 cable.forEach(([x,y],i)=>shape(lights,gem,[0xffb982,0xaef9de,0xff777d][i%3]!,x!,y!-.067,2.23,.064,.086,.065))
}

function badge(g:T.Group){
 const sign=group(g,0,3.44,2.06)
 block(sign,brass,0,0,0,3.82,1.055,.243)
 block(sign,ink,0,0,.102,3.693,.927,.154)
 // Wheel, axle and two swept wings.
 const hub=group(sign,-.92,0,.216)
 shape(hub,hoop,cream,0,0,0,.314,.314,.4)
 for(let k=0;k<6;k++)block(hub,brass,0,0,.006,.038,.514,.034).rotation.z=k*pi/6
 shape(hub,gem,brass,0,0,.049,.102,.102,.067)
 for(const s of sides){
  const wing=group(hub)
  if(s<0)wing.rotation.y=pi
  for(let i=0;i<3;i++)cut(wing,cream,[[.408,.21],[.83-i*.089,.267],[.747-i*.086,.157],[.418,.135]],.056,.009,0,-i*.142)
 }
 // Raised lettering for 차고.
 const word=group(sign,.926,.007,.22)
 const stroke=(x:number,y:number,w:number,h:number,r=0)=>{block(word,cream,x,y,word.children.length*.002,w,h,.081).rotation.z=r}
 stroke(-.616,.32,.241,.078)
 stroke(-.616,.176,.49,.081)
 stroke(-.72,-.051,.101,.458,-.58)
 stroke(-.512,-.051,.101,.458,.58)
 stroke(-.251,0,.096,.773)
 stroke(-.162,.031,.201,.093)
 stroke(.371,.262,.613,.09)
 stroke(.628,.05,.101,.486)
 stroke(.331,-.107,.097,.384)
 stroke(.368,-.291,.756,.091)
}

function pump(g:T.Group,light:T.Group){
 const x=-2.99,z=2.27
 block(g,ink,x,.194,z,.779,.297,.589)
 block(g,berry,x,.855,z,.584,1.147,.435)
 block(g,cream,x,1.361,z,.714,.575,.481)
 block(g,berry,x,1.68,z,.753,.168,.534)
 block(g,ink,x,1.376,z+.238,.527,.307,.05)
 block(light,0xffecaf,x,1.388,z+.27,.445,.219,.022)
 block(g,berry,x,1.38,z+.289,.041,.189,.028).rotation.z=-.67
 for(const s of sides)block(g,cream,x+s*.239,.72,z+.223,.029,.607,.032)
 wire(g,ink,.039,[[x-.23,1.49,z],[x-.51,1.381,z],[x-.651,.42,z],[x-.493,.342,z],[x-.414,1.021,z]])
 block(g,iron,x-.402,1.082,z,.119,.33,.141).rotation.z=-.36
 // Side-mounted spare tyre with an inset hub and individually cut treads.
 const wheel=group(g,-x,.943,z-.138)
 for(let k=0;k<20;k++){
  const a=k*pi/10
  block(wheel,iron,.481*Math.cos(a),.481*Math.sin(a),0,.121,.13,.279).rotation.z=a
 }
 shape(wheel,hoop,ink,0,0,.016,.403,.403,1.155)
 shape(wheel,hoop,brass,0,0,.103,.274,.274,.49)
 for(let k=0;k<4;k++)block(wheel,cream,0,0,.114,.05,.459,.028).rotation.z=k*pi/4
 shape(wheel,gem,ink,0,0,.151,.13,.13,.093)
}
function bay(g:T.Group,light:T.Group){
 block(g,iron,0,.039,0,7.391,.231,4.269)
 block(g,ink,0,1.473,-1.896,5.119,2.767,.241)
 for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)
  block(g,0x496767,i*.648,1.653+j*.58,-1.746,.599,.539,.058)
 for(const s of sides){
  block(g,teal,s*1.551,.604,-1.374,1.374,.913,.792)
  block(g,cream,s*1.551,1.026,-1.361,1.423,.116,.841)
  for(let i=0;i<3;i++)block(g,mint,s*1.551,.353+i*.234,-.956,1.26,.193,.066)
  for(let i=0;i<3;i++){block(g,brass,s*1.551,.353+i*.234,-.91,.24,.036,.073);block(g,ink,s*1.551,.385+i*.234,-.911,.15,.025,.032)}
  block(g,iron,s*1.57,1.19,-1.36,.63,.25,.36)
  block(g,brass,s*1.57,1.35,-1.36,.26,.07,.10)
  for(let j=-1;j<=1;j++)block(g,cream,s*1.57+j*.18,1.12,-1.1,.12,.025,.098)
  block(light,0xffdf93,s*2.249,1.468,1.823,.069,2.299,.071)
  for(let i=0;i<6;i++)block(g,brass,s*(.399+i*.291),.163,2.031,.173,.022,.187).rotation.y=.37
 }
 block(g,ink,0,2.767,1.869,5.221,.282,.339)
 for(let k=-6;k<=6;k++)block(g,brass,k*.379,2.758,2.051,.193,.212,.033).rotation.z=.37
}

// Hinged sections follow a vertical rail, a quarter circle, then the ceiling.
function shutter(root:T.Group){
 const proto=new T.Group()
 block(proto,teal,0,0,0,4.55,.249,.091)
 block(proto,mint,0,.018,.052,4.443,.15,.052)
 for(const s of sides)block(proto,brass,s*2.062,.012,.093,.126,.084,.043)
 const slat=painted(proto,'section')
 const door=new T.InstancedMesh(slat.geometry,slat.material,10)
 door.name='garage-shutter'
 door.castShadow=door.receiveShadow=true
 root.add(door)
 const step=new T.Object3D(),r=.414,arc=pi*r*.5
 return (open:number)=>{
  for(let i=0;i<10;i++){
   const path=.271+i*.249+2.883*open
   const angle=T.MathUtils.clamp((path-2.17)/r,0,pi/2)
   step.position.set(0,Math.min(path,2.17)+r*Math.sin(angle),1.664-r*(1-Math.cos(angle))-Math.max(0,path-2.17-arc))
   step.rotation.x=-angle
   step.updateMatrix()
   door.setMatrixAt(i,step.matrix)
  }
  door.instanceMatrix.needsUpdate=true
  door.boundingSphere=null
  door.boundingBox=null
 }
}
type Fleet={garage?:Vehicle[]}
export function villageGarage(home:T.Scene){
 const {x,z}=garageCenter
 const root=group(home,x/span,0,z/span)
 root.scale.set(1/span,1/rise,1/span)
 root.name='village-garage'
 const shell=new T.Group(),light=new T.Group(),sign=new T.Group()
 roof(shell,light);bay(shell,light);pump(shell,light);badge(sign)
 root.add(painted(shell,'garage-workshop'),painted(light,'garage-lights',true),painted(sign,'차고'))
 const roll=shutter(root)
 roll(0)
 const display=group(root,0,.172,0)
 display.visible=false
 display.name='garage-display'
 const models=new Map<Vehicle,ReturnType<typeof landVehicle>|ReturnType<typeof kingDragon>>()
 let visible:Vehicle|undefined
 function exhibit(id:Vehicle){
  let model=models.get(id)
  if(!model){
   model=id==='dragon'?kingDragon():landVehicle(id)
   model.root.scale.setScalar(id==='dragon'?.367:id==='tank'?.721:id==='car'?.837:1)
   model.root.rotation.y=1.129
   models.set(id,model)
  }
  if(id!==visible){
   display.clear()
   display.add(model.root)
   visible=id
  }
  return model
 }
 let last=0,travel=0
 function tick(t:number,player:{x:number,z:number},fleet:Fleet,riding?:Vehicle,preview?:Vehicle){
  const dt=T.MathUtils.clamp(t-last,0,.12)
  last=t
  const front=player.z-z
  const near=Math.abs(player.x-x)<5.26&&front>1.9&&front<7.46
  const next=T.MathUtils.clamp(travel+(near?dt:-dt)/1.26,0,1)
  if(next!==travel){
   travel=next
   roll(T.MathUtils.smoothstep(travel,0,.676))
   display.position.z=1.191*T.MathUtils.smoothstep(travel,.677,1)
  }
  display.visible=travel>0
  if(!display.visible)return
  const owned=fleet.garage
  const parked=owned?.at(-1)===riding?owned?.at(-2):owned?.at(-1)
  const id=preview??parked??'bike'
  const model=exhibit(id)
  model.move(t,0,0)
 }
 return {root,tick}
}
