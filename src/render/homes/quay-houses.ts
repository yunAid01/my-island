import * as T from 'three'
import {box,group,oval,shape} from '../pets/toys.ts'
import {forms} from '../parts/forms.ts'
import {carve} from '../parts/carvings.ts'

const chalk=0xfff5dc,reef=0xea5a46,blue=0x254b72,teal=0x3678b6
const gold=0xffb33c,oak=0xa55e39,light=0xffdc87
const brassRing=new T.TorusGeometry(1,.134,6,24)
const glass=new T.MeshStandardMaterial({
 color:light,emissive:0xffb232,emissiveIntensity:.76,roughness:.23
})
function turned(...profile:[number,number][]){
 return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32)
}
const shaft=turned([1.84,0],[1.84,.22],[1.61,.42],[1.04,4.88],[1.21,5.17],[1.48,5.32])
const skirt=turned([1.87,0],[1.87,.23],[1.64,.445],[1.61,.445])
const sash=turned([1.283,3.12],[1.181,3.92])
const crown=turned([0,6.878],[1.24,6.878],[1.24,6.99],[.971,7.088],[.514,7.498],[.18,7.64],[0,7.66])
const drum=new T.CylinderGeometry(1,1,1,32)
const railing=new T.TorusGeometry(1.432,.044,6,36)
function porthole(g:T.Group,r:number){
 shape(g,brassRing,blue,0,0,0,r,r,r)
 oval(g,light,0,0,-.017,r*.925,r*.925,.069).material=glass
 box(g,gold,0,0,.061,r*1.8,.038,.035)
 box(g,gold,0,0,.061,.038,r*1.8,.035)
}
function lighthouse(port:T.Group){
 const g=group(port,-4.5,0,12)
 shape(g,shaft,chalk,0,0,0)
 shape(g,skirt,blue,0,0,0)
 shape(g,sash,reef,0,0,0)
 for(let k=0;k<8;k++){
  const side=group(g)
  side.rotation.y=k*Math.PI/4
  const y=k%2?2.34:4.49
  const pane=group(side,0,y,1.693-y*.128)
  pane.rotation.x=-.125
  porthole(pane,.282)
 }
 const entrance=group(g,0,0,1.716)
 box(entrance,blue,0,1,0,1.21,2,.36)
 box(entrance,teal,0,.926,.191,.968,1.852,.086)
 for(let i=-2;i<=2;i++)box(entrance,blue,i*.167,.517,.239,.015,.942,.015)
 porthole(group(entrance,0,1.396,.261),.249)
 oval(entrance,gold,.321,.83,.284,.068)
 box(entrance,reef,0,2.038,-.058,1.44,.166,1.014).rotation.x=.124
 shape(g,drum,blue,0,5.366,0,1.58,.167,1.58)
 shape(g,drum,gold,0,5.473,0,1.592,.056,1.592)
 for(const y of [5.68,6.012])shape(g,railing,blue,0,y,0).rotation.x=Math.PI/2
 for(let k=0;k<16;k++){
  const bay=group(g)
  bay.rotation.y=k*Math.PI/8
  box(bay,blue,0,5.751,1.431,.049,.553,.046)
  if(k%2===0)box(bay,teal,0,6.16,.895,.103,1.469,.126)
 }
 shape(g,drum,light,0,6.166,0,.874,1.409,.874).material=glass
 for(const y of [5.56,6.186,6.853])shape(g,drum,blue,0,y,0,.945,.072,.945)
 shape(g,crown,teal,0,0,0)
 oval(g,gold,0,7.762,0,.16,.208,.16)
}

const wall=new T.Shape()
wall.moveTo(-1.946,0)
wall.lineTo(1.946,0)
wall.lineTo(1.946,2.69)
wall.lineTo(0,3.62)
wall.lineTo(-1.946,2.69)
wall.closePath()
const kioskBody=new T.ExtrudeGeometry(wall,{depth:2.522,bevelSize:.046,bevelThickness:.046,bevelSegments:2})
function kiosk(port:T.Group){
 const g=group(port,4.5,0,12)
 shape(g,kioskBody,chalk,0,.046,-1.689)
 box(g,blue,0,.164,-.426,4.042,.328,2.691)
 for(let k=0;k<9;k++){
  const z=-1.816+k*.356
  shape(g,forms.roof,k%2?teal:0x2b669c,0,2.694,z,2.282,1.602,.186)
 }
 for(const s of [-1,1]){
  const side=group(g,1.993*s,1.431,-.417)
  side.rotation.y=s*Math.PI/2
  porthole(side,.427)
  for(const z of [-1.649,.831])box(g,teal,s*1.929,1.369,z,.163,2.715,.179)
  box(g,blue,s*1.593,1.067,1.871,.094,2.134,.098)
  box(g,blue,s*1.593,2.241,1.379,.096,.097,1.134).rotation.x=.248
 }
 box(g,blue,0,1.541,.917,2.919,1.409,.122)
 box(g,light,0,1.608,.984,2.66,1.037,.044).material=glass
 for(const x of [-.86,0,.86])box(g,teal,x,1.607,1.018,.084,1.067,.068)
 box(g,oak,0,.971,1.184,3.047,.141,.715)
 box(g,gold,0,.965,1.548,3.018,.041,.028)
 for(let k=-5;k<=5;k++){
  const color=k%2?reef:chalk
  box(g,color,k*.327,2.344,1.481,.331,.098,1.255).rotation.x=.267
  oval(g,color,k*.327,2.132,2.052,.171,.158,.058)
 }
 // Ticket rolls, brass call bell and twin pennants on the gable.
 for(let i=0;i<3;i++)box(g,i%2?reef:chalk,-.831,1.065+.063*i,1.286,.411,.064,.273).rotation.y=i*.095
 oval(g,blue,.937,1.069,1.29,.179,.037,.166)
 oval(g,gold,.937,1.122,1.29,.137,.122,.137)
 oval(g,blue,.937,1.26,1.29,.04)
 box(g,blue,0,2.884,.927,1.446,.526,.142)
 for(const s of [-1,1]){
  carve('beak',g,s>0?reef:chalk,s*.444,2.912,1.017,.158,.155,.043)
 }
 carve('spark',g,gold,0,2.897,1.021,.175,.2,.043)
}
export function quayHouses(port:T.Group){
 lighthouse(port)
 kiosk(port)
}
