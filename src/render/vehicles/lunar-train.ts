import {trainPose,type Profile} from '../../world/travel/rail-profile.ts'
import * as T from 'three'
import {batch,box,group,shape} from '../pets/toys.ts'
import {cut,badge,cream,gold,sides,type Motion,type Outline} from './transport.ts'

const night=0x18243f,indigo=0x334b88,teal=0x227d83,coral=0xce5148
const bronze=0xae603b,silver=0xb3d5df
const radius=.49,gauge=.85,crank=.203
export const wheelContact=-1.11
const axleY=wheelContact+radius
const stations=[-2.16,-.86,.44,1.74] as const
const sparkle:Outline=[[0,.23],[.043,.052],[.17,0],[.043,-.046],[0,-.23],[-.043,-.046],[-.17,0],[-.043,.052]]
const moon:Outline=[[.118,.235],[-.04,.223],[-.161,.141],[-.214,.012],[-.17,-.127],[-.064,-.208],[.101,-.219],[.219,-.125],[.079,-.136],[-.028,-.077],[-.055,.054],[-.009,.16]]
const glow=new T.MeshBasicMaterial({color:0xfff2ae})
const lampPane=new T.BoxGeometry(1,1,1)

function light(parent:T.Group,x:number,y:number,z:number,w:number,h:number,d:number){
 const glass=new T.Mesh(lampPane,glow)
 glass.position.set(x,y,z)
 glass.scale.set(w,h,d)
 parent.add(glass)
}

// Track origin is the running surface, not the bottom of the sleepers.
const railSection=new T.BoxGeometry(1,1,1)
export function rails(parent:T.Group,length:number,profile?:Profile){
 const track=group(parent)
 track.name='moon-rails'
 const count=Math.ceil(length/.91)
 for(let i=0;i<count;i++){
  const x=((i+.5)/count-.5)*length
  const sleeper=profile?group(track,x,profile(x),0):track
  if(profile)sleeper.rotation.z=Math.atan((profile(x+.1)-profile(x-.1))/.2)
  const dx=profile?0:x
  shape(sleeper,railSection,i%2?0x65415c:0x78495d,dx,-.201,0,.243,.132,2.41)
  for(const s of sides)shape(sleeper,railSection,bronze,dx,-.135,s*gauge,.196,.044,.308)
 }
 if(profile){
  const step=length/count
  for(let j=0;j<count;j++){
   const x=-length/2+j*step,y=profile(x),dy=profile(x+step)-y
   const section=group(track,x+step/2,y+dy/2,0)
   section.rotation.z=Math.atan2(dy,step)
   const width=Math.hypot(step,dy)+.009
   for(const s of sides){
    shape(section,railSection,night,0,-.103,s*gauge,width,.11,.102)
    shape(section,railSection,silver,0,-.033,s*gauge,width,.066,.16)
    shape(section,railSection,gold,0,-.081,s*(gauge+.05),width,.026,.026)
   }
  }
 }else for(const s of sides){
  box(track,night,0,-.101,s*gauge,length,.094,.086)
  box(track,silver,0,-.037,s*gauge,length,.074,.153)
  box(track,gold,0,-.084,s*(gauge+.047),length,.023,.021)
 }
 batch(track)
 return track
}

export function alignTrain(root:T.Group,profile:Profile,x:number,level:number){
 const {y,pitch}=trainPose(profile,x)
 root.rotation.set(0,0,pitch)
 root.position.x+=wheelContact*Math.sin(pitch)
 root.position.y=level+y-wheelContact*Math.cos(pitch)
}

function tyre(outer:number,inner:number,width:number){
 const outline=new T.Shape()
 outline.absarc(0,0,outer,0,Math.PI*2,false)
 const hole=new T.Path()
 hole.absarc(0,0,inner,0,Math.PI*2,true)
 outline.holes.push(hole)
 return new T.ExtrudeGeometry(outline,{depth:width,bevelEnabled:false,curveSegments:16}).translate(0,0,-width/2)
}
const tread=tyre(radius,.39,.142),rim=tyre(.453,.414,.022)
const hub:Outline=[[-.13,0],[-.069,.112],[.07,.112],[.13,0],[.07,-.112],[-.069,-.112]]

function wheels(root:T.Group,fixed:T.Group,s:number,animate:Motion[]){
 const rotors=stations.map(x=>{
  const wheel=group(root,x,axleY,s*gauge)
  wheel.name='driving-wheel'
  shape(wheel,tread,night,0,0,0)
  shape(wheel,rim,gold,0,0,s*.071)
  for(let i=0;i<5;i++)box(wheel,coral,0,0,0,.832,.053,.078).rotation.z=i*Math.PI/5
  cut(wheel,bronze,hub,.156,.012)
  cut(wheel,gold,hub,.109,.009,crank,0,s*.083).scale.set(.52,.52,1)
  batch(wheel)
  return wheel
 })
 const beam=group(root,0,0,s*.999)
 box(beam,silver,-.21,0,0,4.03,.086,.061)
 for(const x of stations)cut(beam,bronze,hub,.097,.009,x).scale.set(.61,.61,1)
 batch(beam)
 const link=group(root,0,0,s*1.073)
 link.name='piston-link'
 const length=1.144
 box(link,gold,length/2,0,0,length,.081,.065)
 for(const x of [0,length])cut(link,night,hub,.094,.007,x).scale.set(.48,.48,1)
 batch(link)
 const piston=box(root,silver,0,axleY,s*1.073,.677,.064,.078)
 box(fixed,bronze,2.139,axleY,s*1.074,.551,.232,.227)
 box(fixed,night,2.109,-.431,s*.889,.287,.393,.418)
 for(const x of [1.914,2.346])box(fixed,gold,x,axleY,s*1.074,.063,.269,.26)
 // Quarter the two cranksets. Solve the crosshead along a horizontal
 // guide so the length of the connecting rod never changes.
 const drive=(t:number)=>{
  const distance=root.userData.travelDistance??t*(118/13)
  const phase=-distance/radius+(s<0?Math.PI/2:0)
  const dx=crank*Math.cos(phase),dy=crank*Math.sin(phase)
  for(const wheel of rotors)wheel.rotation.z=phase
  beam.position.set(dx,axleY+dy,s*.999)
  const run=Math.sqrt(length*length-dy*dy)
  link.position.set(stations[2]+dx,axleY+dy,s*1.073)
  link.rotation.z=Math.atan2(-dy,run)
  piston.position.x=link.position.x+run+.324
 }
 drive(0)
 animate.push(drive)
}

function carriage(fixed:T.Group){
 // An open observation deck between the boiler and the covered mail bay.
 box(fixed,night,0,-.224,0,5.984,.375,1.413)
 box(fixed,bronze,0,-.029,0,5.963,.158,1.917)
 for(const x of stations){
  box(fixed,night,x,axleY,0,.143,.141,1.76)
  for(const s of sides)box(fixed,night,x,-.476,s*.578,.231,.369,.16)
 }
 for(const s of sides){
  box(fixed,gold,0,-.01,s*.964,5.984,.057,.048)
  box(fixed,coral,-.242,-.143,s*.858,5.396,.169,.121)
  for(let j=0;j<5;j++)badge(fixed,cream,j*.484-1.08,-.151,s*.923,.06,.065)
  for(const x of [-2.792,-2.009]){
   box(fixed,teal,x,1.313,.764*s,.133,2.671,.121)
   box(fixed,gold,x,1.989,.764*s,.174,.089,.154)
  }
  cut(fixed,indigo,[[-2.964,.042],[-2.964,.959],[-2.755,1.061],[-1.951,1.061],[-1.792,.921],[-1.792,.042]],.153,.031,0,0,s*.756)
  box(fixed,gold,-2.381,1.059,s*.759,1.206,.067,.212)
  cut(fixed,gold,moon,.045,.007,-2.423,.558,s*.854)
  badge(fixed,cream,-2.319,.642,s*.855,.066,.091)
  light(fixed,-2.783,1.773,s*.77,.206,.294,.169)
  for(const y of [1.61,1.935])box(fixed,bronze,-2.783,y,s*.77,.255,.07,.226)
 }
 box(fixed,teal,-2.89,.499,0,.11,.927,1.467)
 box(fixed,indigo,-2.322,.266,0,1.087,.429,1.533)
 box(fixed,coral,-2.322,.515,0,1.087,.141,1.393)
 const roof=group(fixed,-2.551,2.543,0)
 roof.rotation.y=Math.PI/2
 const canopy:Outline=[[-1.096,-.091],[-.91,.065],[-.458,.212],[.465,.212],[.903,.062],[1.096,-.091],[.685,-.063],[0,.053],[-.688,-.063]]
 cut(roof,night,canopy,1.335,.039)
 for(const dz of [-.653,.653])cut(roof,gold,canopy,.069,.023,0,0,dz)
 for(const dx of [-.982,.982])box(roof,teal,dx,-.044,0,.134,.123,1.326)
 box(roof,indigo,0,.227,0,.795,.117,1.356)
}

function engine(fixed:T.Group){
 const hood:Outline=[[1.436,.013],[1.436,.654],[1.692,.954],[2.592,.954],[2.927,.721],[2.927,.086],[2.757,.012]]
 cut(fixed,indigo,hood,1.336,.079)
 for(const s of sides){
  box(fixed,teal,2.115,.244,s*.708,1.323,.364,.182)
  for(let j=0;j<4;j++)box(fixed,night,1.673+j*.113,.257,s*.802,.054,.207,.051).rotation.z=-.175
  for(const x of [1.614,2.565])box(fixed,gold,x,.664,s*.666,.092,.485,.06)
  box(fixed,bronze,2.103,.443,s*.733,1.45,.067,.115)
  cut(fixed,gold,sparkle,.041,.009,2.097,.702,s*.681)
  for(const dx of [-.217,.217])badge(fixed,cream,2.09+dx,.687,s*.682,.048,.086)
  box(fixed,night,2.831,.305,s*.784,.341,.453,.266)
  light(fixed,2.898,.329,s*.784,.278,.262,.283)
  box(fixed,gold,2.866,.504,s*.784,.407,.109,.316)
 }
 box(fixed,gold,2.036,.997,0,1.018,.096,.678)
 const stack=group(fixed,2.415,.98,0)
 cut(stack,night,[[-.249,0],[-.159,.586],[-.34,.881],[-.206,.979],[.212,.979],[.34,.881],[.159,.586],[.249,0]],.427,.035)
 box(stack,bronze,0,.607,0,.414,.094,.504)
 box(stack,gold,0,.918,0,.782,.131,.556)
 box(stack,night,0,.995,0,.594,.07,.401)
 const lamp=group(fixed,2.973,.494,0)
 lamp.rotation.y=Math.PI/2
 cut(lamp,night,hub,.161,.012).scale.set(2.89,2.89,1)
 cut(lamp,gold,hub,.067,.012,0,0,.094).scale.set(2.41,2.41,1)
 cut(lamp,teal,hub,.061,.009,0,0,.146).scale.set(1.989,1.989,1)
 const star:T.Mesh=cut(lamp,cream,sparkle,.047,.006,0,0,.192)
 star.material=glow
 box(fixed,coral,2.913,-.187,0,.359,.244,2.024)
 for(let i=-4;i<=4;i++){
  const bar=box(fixed,bronze,3.128,-.464,i*.194,.101,.739,.083)
  bar.rotation.z=.582
 }
 box(fixed,gold,3.327,-.779,0,.151,.128,1.917)
}

export function train(root:T.Group,fixed:T.Group,animate:Motion[]){
 carriage(fixed)
 engine(fixed)
 for(const s of sides)wheels(root,fixed,s,animate)

}
