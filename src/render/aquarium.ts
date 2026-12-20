import * as T from 'three'
import {batch,box,group,oval,shape} from './toys.ts'
import {carve} from './carvings.ts'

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

// The fish, tail lobes, eyes and bubbles share a single dynamic draw call.
function school(tank:T.Group){
 const cloud=new T.InstancedMesh(bead,new T.MeshStandardMaterial({roughness:.42}),8*8+14+8)
 cloud.frustumCulled=false
 cloud.count=0
 tank.add(cloud)
 const q=new T.Object3D(),tint=new T.Color()
 function add(c:number,x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
  q.position.set(x,y,z);q.scale.set(w,h,d);q.rotation.z=angle;q.updateMatrix()
  cloud.setMatrixAt(cloud.count,q.matrix)
  cloud.setColorAt(cloud.count++,tint.setHex(c))
 }
 return (t:number,colors:readonly number[])=>{
  cloud.count=0
  for(let i=0;i<Math.min(8,colors.length);i++){
   const lane=i%4
   const phase=t*(.66+.071*lane)+lane*1.83+(i>=4?Math.PI:0)
   const x=1.266*Math.sin(phase)
   const y=1.024+.386*lane+.106*Math.sin(phase*2.47+i)
   const z=1.654-.157*Math.cos(phase)
   const s=Math.tanh(Math.cos(phase)*6),c=colors[colors.length>8?(i+Math.floor(t/12))%colors.length:i]!
   const flick=.045*Math.sin(10*t+i)
   add(c,x,y,z,.211,.121,.089)
   add(cream,x+.015*s,y-.059,z,.144,.062,.074)
   for(const sign of [-1,1])
    add(c,x-.243*s,y+sign*.044,z+flick,.111,.05,.026,-sign*s*.546)
   add(brass,x-.045*s,y+.096,z,.078,.049,.026,-s*.33)
   add(c,x-.042*s,y-.027,z+.078,.069,.045,.027,s*.6+flick*3)
   add(ink,x+.11*s,y+.024,z+.082,.03,.031,.018)
   add(pearl,x+.115*s,y+.034,z+.098,.01,.01,.007)
  }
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
 return school(tank)
}
