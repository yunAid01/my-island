import * as T from 'three'
import type {fish} from '../../../world/fishing/catalog/fishing.ts'
import {trophy} from '../../trophy.ts'
import {batch,box,group,oval,shape} from '../../toys.ts'
import {carve} from '../../carvings.ts'
import {whaleShark} from './aquarium-whale.ts'

const ink=0x183959,teal=0x207f87,lagoon=0x3bbabd,cream=0xfff1d4
const coral=0xfb7d66,brass=0xffbe4b,pearl=0xfafaff
const arch=new T.Shape()
arch.moveTo(-1,0)
arch.bezierCurveTo(-.94,.68,-.5,1,0,1)
arch.bezierCurveTo(.5,1,.94,.68,1,0)
arch.closePath()
const vault=new T.ExtrudeGeometry(arch,{
 depth:1,curveSegments:10,bevelSize:.017,bevelThickness:.018,bevelSegments:2
})
const rim=new T.TorusGeometry(1,.114,6,20)
const bead=new T.SphereGeometry(1,12,8)

function pavilion(g:T.Group){
 box(g,cream,0,1.44,-.391,5.47,2.88,2.98)
 box(g,ink,0,.17,-.01,5.643,.34,3.986)
 box(g,teal,0,.35,-.01,5.606,.141,3.928)
 for(const s of [-1,1]){
  // Deep jambs hide the side walls of the recessed display.
  box(g,cream,s*2.563,1.58,1.398,.375,2.55,1.047)
  box(g,teal,s*2.61,1.564,1.95,.163,2.492,.144)
  for(let j=0;j<3;j++){
   const port=group(g,s*2.741,1.478,j*.973-.986)
   port.rotation.y=s*Math.PI/2
   shape(port,rim,ink,0,0,0,.375,.375,.54)
   oval(port,brass,0,0,.016,.348,.348,.057)
   box(port,teal,0,0,.081,.668,.054,.046)
   box(port,teal,0,0,.081,.054,.668,.046)
  }
 }
 // Curved copper courses with cream fascia and an overhanging drip edge.
 box(g,ink,0,2.838,.02,5.795,.202,4.126)
 for(let k=0;k<12;k++)
  shape(g,vault,k%2?teal:lagoon,0,2.907,-2.071+k*.339,2.869,1.25,.346)
 shape(g,vault,cream,0,2.907,1.998,2.855,1.222,.107)
 shape(g,vault,ink,0,2.907,2.109,2.635,1.064,.02)
 for(const s of [-1,1]){
  carve('spark',g,brass,s*1.264,3.344,2.155,.116,.154,.04)
  carve('spark',g,cream,s*1.671,3.222,2.152,.067,.081,.033)
 }
 // Scallop ribs meet at a pearl above the front tank.
 for(let k=-4;k<=4;k++){
  const rib=group(g,0,3.112,2.173)
  rib.rotation.z=k*.271
  const length=1.411-.083*Math.abs(k)
  oval(rib,k%2?coral:0xffad87,0,length*.46,0,.217,length*.54,.074)
  oval(rib,cream,0,length*.62,.066,.036,length*.218,.018)
 }
 oval(g,brass,0,3.127,2.172,.309,.159,.051)
 oval(g,pearl,0,3.243,2.206,.207,.207,.084)
 box(g,ink,1.832,1.405,1.486,1.283,2.592,.921)
 box(g,coral,1.832,1.308,1.983,1.018,2.301,.097)
 shape(g,rim,brass,1.832,1.841,2.064,.343,.343,.365)
 oval(g,lagoon,1.832,1.841,2.048,.31,.31,.034)
 carve('spark',g,cream,1.832,1.841,2.084,.118,.114,.018)
 for(let k=-1;k<2;k++)box(g,0xbd5548,1.832+.247*k,.757,2.036,.021,1.073,.014)
 oval(g,brass,2.191,1.085,2.083,.072)
 box(g,cream,1.832,.103,2.002,1.408,.206,.552)
}

function reef(g:T.Group){
 const glow=new T.MeshStandardMaterial({color:0x1b819e,emissive:0x085883,roughness:.66})
 box(g,ink,0,1.584,1.148,3.68,2.247,.089).material=glow
 for(const h of [.44,2.699]){
  box(g,teal,0,h,1.62,3.753,.22,.991)
  box(g,brass,0,h,2.129,3.769,.058,.046)
 }
 for(const s of [-1,1]){
  box(g,ink,s*1.819,1.572,1.626,.145,2.156,.904)
  for(let k=0;k<4;k++)oval(g,brass,s*1.819,.746+k*.547,2.088,.039)
  for(let i=0;i<4;i++){
   const x=s*(1.601-.177*i)
   oval(g,i%2?0x55caa8:0x37ae95,x,.869,1.348,.111,.547-i*.052,.059).rotation.z=s*(i-.9)*.235
  }
  for(let j=-1;j<=1;j++){
   const x=s*1.38+j*.086
   oval(g,coral,x,.782,1.876,.055,j?.178:.281,.055).rotation.z=-j*.584
   oval(g,0xffb89d,x+j*.087,j?.919:1.033,1.876,.063)
  }
 }
 for(let j=0;j<19;j++)
  oval(g,j%3?0xffcf85:cream,-1.603+j*.178,.556,1.671,.212,.085+.053*Math.sin(j*2.46),.339)
}

// Keep the bubbles and waving plants in one draw. The fish use the
// same articulated bodies as a fresh catch, each on its own swim cycle.
function school(tank:T.Group){
 const rack=group(tank)
 rack.name='aquarium-school'
 const swimmers=Array.from({length:8},()=>{
  const body=group(rack)
  body.visible=false
  return {body,swim:trophy(body)}
 })
 const cloud=new T.InstancedMesh(bead,new T.MeshStandardMaterial({roughness:.42}),22)
 cloud.name='aquarium-current'
 cloud.instanceMatrix.setUsage(T.DynamicDrawUsage)
 cloud.boundingSphere=new T.Sphere(new T.Vector3(0,1.56,1.61),2.33)
 cloud.count=0
 tank.add(cloud)
 const q=new T.Object3D(),tint=new T.Color()
 function add(c:number,x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
  q.position.set(x,y,z);q.scale.set(w,h,d)
  q.rotation.set(0,0,angle)
  q.updateMatrix()
  cloud.setMatrixAt(cloud.count,q.matrix)
  cloud.setColorAt(cloud.count++,tint.setHex(c))
 }
 return (t:number,stock:readonly (typeof fish)[number][])=>{
  for(const [i,{body,swim}] of swimmers.entries()){
   body.visible=i<stock.length
   if(!body.visible)continue
   // With a full window replace only the oldest fish at each change.
   const slots=swimmers.length
   const turn=stock.length>slots?Math.ceil((Math.floor(t/3)-i)/slots):0
   const spec=stock[(i+turn*slots)%stock.length]!
   body.userData.species=spec.name
   const lane=i%4
   const phase=t*(.66+.071*lane)+lane*1.83+(i>=4?Math.PI:0)
   const s=Math.sin(phase),c=Math.cos(phase)
   const x=1.216*s*(1.195-.195*s*s)
   const y=.994+.39*lane+.047*Math.sin(phase*2.47+i)
   const z=1.61-.149*c
   const vx=1.216*c*(1.195-.585*s*s),vz=.149*s
   const roll=/가오리|넙치|가자미/.test(spec.name)?-.72:0
   body.position.set(x,y,z)
   body.rotation.set(roll+.17*s**5,Math.atan2(vz,-vx),-.079*Math.cos(phase*2.47+i),'YZX')
   body.scale.setScalar(.356+Math.min(.07,spec.size*.00085))
   swim(spec.name,spec.color,3.8+t*(.65+.056*lane)+i*.84)
  }
  cloud.count=0
  for(let j=0;j<14;j++){
   const u=(j*.381+t*(.25+.044*(j%3)))%1
   const r=.014+.028*Math.sin(u*Math.PI)
   const x=(j%2?1:-1)*(1.495+.12*Math.sin(j+u*7))
   add(0x9ef8ff,x,.744+1.756*u,1.724,r,r,.024)
  }
  for(let j=0;j<8;j++){
   const angle=.29*Math.sin(1.84*t+j)+.1*(j%4-1.5)
   const h=.172+.032*(j%4),foot=(j<4?-1:1)*(1.12-.093*(j%4))
   add(j%2?0x50d7ab:0x248e82,foot-h*Math.sin(angle),.582+h*Math.cos(angle),1.374,.044,h,.034,angle)
  }
  cloud.instanceMatrix.needsUpdate=true
  cloud.instanceColor!.needsUpdate=true
 }
}

// Build upwards over the existing plinth. The street, stair and the original
// donation window stay in the same place through both building stages.
function upperAquarium(root:T.Group){
 const upper=group(root)
 upper.name='upper-aquarium'
 const hall=group(upper)
 const glass=new T.MeshPhongMaterial({color:0x81e6ff,transparent:true,opacity:.17,depthWrite:false,shininess:105})
 for(const side of [-1,1])for(const end of [-1,1]){
  box(hall,ink,side*2.62,4.4,1.39*end,.24,3.1,.24)
  for(const y of [3.12,3.78,5.79])box(hall,brass,side*2.62,y,1.39*end,.29,.094,.29)
 }
 for(const y of [4.11,5.98]){
  box(hall,teal,0,y,0,5.83,.25,3.28)
  box(hall,brass,0,y+.09,0,5.91,.066,3.32)
  box(hall,cream,0,y-.09,0,5.93,.061,3.34)
 }
 box(hall,0x217fa1,0,5,-1.43,5.29,1.8,.08)
 for(let j=0;j<25;j++){
  const u=(j-12)*.204,v=.12+.14*Math.sin(j*2.3)
  oval(hall,j%2?0xfbb363:0xffe7a2,u,4.25,.87+v,.21,.09+v*.26,.36)
  if(j%4===0)for(const s of [-1,0,1])
   oval(hall,j%3?0xff7964:0x6bf2bc,u+s*.097,4.41,.74,.047,s?.18:.27,.06).rotation.z=-s*.36
 }
 batch(hall)
 const pane=new T.Mesh(new T.BoxGeometry(5.25,1.64,2.8),glass)
 upper.add(pane);pane.position.y=5.04
 const ray=group(upper),swim=trophy(ray)
 ray.scale.setScalar(.94)
 let dome:ReturnType<typeof whaleDome>|undefined
 return (t:number,level:number)=>{
  upper.visible=level>0
  if(!upper.visible)return
  const a=t*.59
  ray.position.set(1.56*Math.cos(a),5.1+.093*Math.sin(2.2*a),.61*Math.sin(a))
  ray.rotation.set(-.78+.12*Math.cos(3*a),Math.atan2(.61*Math.cos(a),1.56*Math.sin(a)),0,'YXZ')
  swim('오로라가오리',0x80d7ff,t*.65+4)
  if(level>1)dome??=whaleDome(upper,glass)
  dome?.(t,level>1)
 }
}
function whaleDome(parent:T.Group,glass:T.Material){
 const dome=group(parent,0,6.15,0)
 dome.name='whale-dome'
 const base=group(dome),ring=new T.TorusGeometry(1,.055,8,48)
 const rib=new T.TorusGeometry(1,.013,6,32,Math.PI)
 shape(base,rib,brass,0,0,0,2.49,1.97,1.9)
 shape(base,rib,teal,0,0,0,1.54,1.97,1.9).rotation.y=Math.PI/2
 oval(base,brass,0,1.994,0,.123,.081,.123)
 carve('spark',base,brass,0,2.198,0,.134,.195,.079)
 for(const [y,c] of [[0,ink],[.12,brass]] as const)
  shape(base,ring,c,0,y,0,2.48,1.52,.89).rotation.x=Math.PI/2
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  oval(base,i%2?lagoon:pearl,2.46*Math.cos(a),.18,1.52*Math.sin(a),.059)
 }
 batch(base)
 const roof=new T.Mesh(new T.SphereGeometry(1,40,16,0,2*Math.PI,0,Math.PI/2),glass)
 roof.scale.set(2.49,1.97,1.54);dome.add(roof)
 const animal=group(dome),swim=whaleShark(animal)
 animal.scale.setScalar(.57)
 return (t:number,show:boolean)=>{
  dome.visible=show
  if(!show)return
  animal.position.set(-.2*Math.sin(t*.7),.92+.11*Math.sin(t*.85),0)
  animal.rotation.y=.16*Math.sin(t*.59)
  swim(t)
 }
}
export function aquarium(scene:T.Scene,x:number,y:number,z:number){
 const root=group(scene,x,y,z),building=group(root)
 pavilion(building)
 reef(group(building,-.611,0,0))
 batch(building)
 const tank=group(root,-.611,0,0)
 const pane=box(tank,lagoon,0,1.564,2.042,3.497,2.04,.029)
 pane.castShadow=pane.receiveShadow=false
 pane.material=pane.material.clone()
 pane.material.setValues({color:0x84ebff,opacity:.124,transparent:true,depthWrite:false,roughness:.15})
 const display=school(tank)
 let upper:ReturnType<typeof upperAquarium>|undefined
 return (t:number,stock:readonly (typeof fish)[number][],level=0)=>{
  display(t,stock)
  if(level>0)upper??=upperAquarium(root)
  upper?.(t,level)
 }
}
