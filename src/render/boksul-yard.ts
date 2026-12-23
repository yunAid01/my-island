import {slideHeight,stepRise} from '../world/nursery-course.ts'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {nursery,nurseryLayout,yardCenter} from '../world/boksul-yard.ts'
import {rise,span} from '../world/harbor.ts'
import {group,shape} from './toys.ts'

const milk=0xfff2cf,cream=0xffe6a7,pine=0x14745f,mint=0x4abc94,berry=0xe54c58,pink=0xfb918a
const oak=0x975238,honey=0xd88942,sun=0xffbd31,blue=0x449ac9,sky=0x96dcdc,leaf=0x6cac49
const paints=[berry,sun,mint,blue,pink]
const soft=new RoundedBoxGeometry(1,1,1,1,.086),flat=new T.BoxGeometry()
const bud=new T.IcosahedronGeometry(1,0),clock=new T.CylinderGeometry(1,1,1,24)
const roof=new T.CylinderGeometry(0,1,1,4)
const pi=Math.PI
function block(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,Math.min(w,h,d)<.12?flat:soft,c,x,y,z,w,h,d)
}
function line(p:T.Group,c:number,r:number,points:number[][]){
 const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
 shape(p,new T.TubeGeometry(path,points.length*3,r,6),c,0,0,0)
}

// Bake static parts together, leaving the world-space parent clear for moving pets.
export function build(root:T.Group,name:string,draw:(p:T.Group)=>void){
 const parts:T.BufferGeometry[]=[],p=new T.Group()
 draw(p)
 p.updateMatrixWorld()
 p.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g:T.BufferGeometry=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrixWorld)
  const colors=new Float32Array(g.getAttribute('position').count*3)
  for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.deleteAttribute('uv')
  parts.push(g)
 })
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.79}))
 mesh.name='nursery-'+name
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
 return mesh
}
function blossom(p:T.Group,x:number,y:number,z:number,c:number){
 for(let i=0;i<5;i++){
  const a=i*2*pi/5
  shape(p,bud,c,x+.09*Math.sin(a),y+.09*Math.cos(a),z,.083,.09,.062)
 }
 shape(p,bud,sun,x,y,z+.042,.087,.087,.087)
}
function school(p:T.Group){
 block(p,oak,0,.15,-5.79,8.18,.41,3.98)
 block(p,cream,0,1.61,-5.79,8,2.8,3.89)
 for(let i=0;i<6;i++)block(p,i%2?0xffcb69:0xffd77f,0,.49+i*.43,-3.83,7.98,.421,.067)
 for(const s of [-1,1]){
  block(p,oak,s*3.94,1.57,-3.78,.2,2.9,.18)
  const wing=group(p,s*2.65,0,-3.74)
  block(wing,milk,0,1.55,0,1.73,1.55,.19)
  for(const i of [-1,1])for(const j of [-1,1]){
   block(wing,j>0?sky:blue,i*.375,1.55+j*.334,.1,.667,.585,.052)
   block(wing,0xe2fcf5,i*.375-.126,1.55+j*.334+.059,.14,.061,.39,.023).rotation.z=-.56
  }
  block(wing,pine,0,.78,.1,1.9,.15,.32)
  for(let k=-3;k<=3;k++){
   const c=k%2?milk:berry
   block(wing,c,k*.27,2.37,.13,.27,.088,.53).rotation.x=.38
   block(wing,c,k*.27,2.2,.37,.268,.187,.084)
  }
  block(wing,oak,0,.64,.21,1.62,.24,.33)
  block(wing,honey,0,.74,.21,1.72,.09,.4)
  for(let i=-2;i<=2;i++){
   shape(wing,bud,leaf,i*.29,.85,.25,.19,.16,.14)
   blossom(wing,i*.29,.97+.053*Math.cos(i*5),.31,i%2?milk:berry)
  }
  const pitch=Math.atan2(1.04,2.2)
  const slope=group(p,0,3.42,-5.79+s*1.1)
  slope.rotation.x=s*pitch
  block(slope,pine,0,0,0,8.7,.22,2.56)
  for(let i=-7;i<=7;i++)for(let j=-2;j<=2;j++)
   block(slope,(i+j)%3?mint:0x41af91,i*.574,.119,s*j*.49,.565,.139,.481)
  block(slope,cream,0,-.025,s*1.26,8.76,.27,.155)
 }
 block(p,pine,0,4.05,-5.79,8.78,.24,.32)
 block(p,berry,-3.23,3.97,-6.39,.62,1.76,.7)
 for(const h of [3.55,3.9,4.25,4.6])block(p,0xbf4352,-3.23,h,-6.39,.65,.048,.733)
 block(p,milk,-3.23,4.87,-6.39,.8,.23,.83)
 // Front porch, overlapping dormer planks and a clock under the ridge.
 block(p,milk,0,1.57,-3.73,3.08,3.15,.45)
 for(let k=0;k<14;k++)block(p,cream,0,3.15+k*.11,-4.03,3.05-.21*k,.119,1.17)
 for(const s of [-1,1]){
  block(p,berry,.835*s,3.96,-4.1,2.52,.24,1.68).rotation.z=-s*.76
  block(p,milk,.835*s,3.93,-3.24,2.54,.141,.109).rotation.z=-s*.76
  block(p,pine,.474*s,1.2,-3.48,.967,2.23,.145)
  block(p,mint,.469*s,1.2,-3.39,.859,2.11,.108)
  block(p,milk,.469*s,1.595,-3.329,.694,.97,.061)
  block(p,sky,.469*s,1.595,-3.29,.557,.802,.05)
  block(p,pine,.469*s,.703,-3.319,.663,.55,.07)
  shape(p,bud,sun,s*.195,1.137,-3.227,.084,.084,.084)
 }
 block(p,honey,0,.067,-3.53,2.49,.165,.8)
 block(p,oak,0,2.69,-3.406,3.43,.833,.194)
 block(p,milk,0,2.69,-3.29,3.3,.706,.086)
 for(const [r,c,z] of [[.444,berry,-3.412],[.373,milk,-3.319]] as const)
  shape(p,clock,c,0,3.694,z,r,.137,r).rotation.x=pi/2
 block(p,oak,0,3.79,-3.234,.049,.233,.047)
 block(p,oak,.09,3.755,-3.23,.239,.045,.044).rotation.z=.48
 shape(p,bud,berry,0,3.696,-3.211,.048,.048,.048)
}
function fence(p:T.Group){
 const {side,front,back,gate}=nursery
 for(const s of [-1,1]){
  for(const [x,z,yaw,len] of [[side*s,(back+front)/2,pi/2,front-back],[(gate+side)*s/2,front,0,side-gate],[(4+side)*s/2,back,0,side-4]] as const){
   const panel=group(p,x,0,z)
   panel.rotation.y=yaw
   for(const y of [.25,.611])block(panel,honey,0,y,0,len,.095,.12)
   const count=Math.round(len/.39)
   for(let i=0;i<count;i++){
    const u=((i+.5)/count-.5)*len,h=.749+.073*Math.cos(i*.87)
    block(panel,milk,u,h*.5,.083,.295,h,.115)
    shape(panel,roof,milk,u,h+.058,.083,.207,.141,.081).rotation.y=pi/4
   }
  }
  for(const x of [gate,side]){
   const tall=x===side
   const z=front-(tall?.23:0),h=tall?2.21:1.16
   block(p,oak,s*x,h*.5,z,.219,h,.219)
   block(p,honey,s*x,h,z,.31,.138,.31)
   shape(p,bud,s===1?sun:berry,s*x,h+.19,z,.153,.153,.153)
  }
  const rear=-3.67
  block(p,honey,side*s,1.35,rear,.16,2.7,.16)
  const flagY=(a:number)=>2.71-.44*a-.53*Math.sin(pi*a)
  const flagZ=(a:number)=>rear+(front-.23-rear)*a
  line(p,oak,.032,Array.from({length:7},(_,i)=>[side*s,flagY(i/6),flagZ(i/6)]))
  for(let i=0;i<9;i++){
   const a=(i+.5)/9
   const flag=shape(p,roof,paints[i%5]!,side*s,flagY(a)-.255,flagZ(a),.032,.52,.36)
   flag.rotation.set(pi+.25*Math.cos(pi*a)+.061,0,-.54*s)
  }
  const crest=(t:number)=>1.116-.207*Math.sin(pi*t)
  const at=(t:number)=>s*(gate+(side-gate)*t)
  line(p,oak,.025,Array.from({length:7},(_,i)=>[at(i/6),crest(i/6),front+.134]))
  for(let i=0;i<8;i++){
   const t=(i+.5)/8
   const pennant=shape(p,roof,paints[i%5]!,at(t),crest(t)-.179,front+.164,.229,.366,.033)
   pennant.rotation.z=pi-.157*s*Math.cos(pi*t)
  }
  for(let i=0;i<5;i++){
   const x=(2.25+.337*i)*s,z=front+.329+.058*Math.sin(i*4)
   shape(p,bud,leaf,x,.149,z,.287,.235,.231)
   blossom(p,x,.35+.059*Math.cos(i),z+.065,i%2?milk:pink)
  }
 }
}
function slide(p:T.Group){
 const tower=group(p,5.14,0,-1.36)
 for(const x of [-.39,.39])for(const z of [-.475,.475]){
  block(tower,honey,x,.916,z,.099,1.832,.122)
  shape(tower,bud,sun,x,1.879,z,.089,.089,.089)
 }
 block(tower,mint,0,1.24,0,.935,.173,1.08)
 for(let i=0;i<5;i++)block(tower,paints[i]!,0,(5-i)*stepRise-.0595,-.65-.23*i,.853,.119,.258)
 for(const x of [-.425,.425]){
  line(tower,berry,.062,[[x,1.8,-.51],[x,1.92,0],[x,1.79,.5],[x,1.052,1.52],[x,.366,2.51],[x,.332,2.95]])
  line(tower,pine,.054,[[x,.67,-1.66],[x,1.34,-1.04],[x,1.83,-.482]])
 }
 const chute=(z:number)=>slideHeight(z-1.36)-.046
 for(let i=0;i<20;i++){
  const z=.48+i*.126,y=chute(z),delta=chute(z+.126)-y
  block(tower,sun,0,y+delta/2,z+.063,.89,.092,.151).rotation.x=-Math.atan2(delta,.126)
 }
}
function blocks(p:T.Group){
 for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
  const tile=group(p,-5.135,.294+i*.574,-1.74+(j+i/2)*.587)
  tile.rotation.y=.23*Math.cos(j+i)
  const c=paints[(j+i*2)%5]!
  block(tile,c,0,0,0,.565,.565,.565)
  for(const a of [0,pi/2]){
   const face=group(tile)
   face.rotation.y=a
   block(face,milk,0,0,.28,.461,.461,.024)
   shape(face,bud,c,0,0,.307,.166,.162,.04)
  }
 }
 for(let i=0;i<4;i++){
  const bar=group(p,-5.13,0,.43+i*.576)
  line(bar,paints[i]!, .067,Array.from({length:9},(_,j)=>[-.513*Math.cos(pi*j/8),.157+.568*Math.sin(pi*j/8),0]))
  for(const x of [-.513,.513])block(bar,honey,x,.099,0,.134,.24,.218)
 }
}
function sign(root:T.Group){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=152
 const ctx=canvas.getContext('2d')!
 ctx.fillStyle='#82432b'
 ctx.font='900 104px system-ui,sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText('복슬이 유치원',384,77,710)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const name=new T.Mesh(new T.PlaneGeometry(3.22,.638),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 name.position.set(0,2.69,-3.233)
 root.add(name)
}
// Mark the play zones with low, clean mats; nothing protrudes into the walking lane.
function grounds(p:T.Group){
 for(const zone of nurseryLayout.zones){
  block(p,0xd8b87e,zone.x,.006,zone.z,zone.w+.09,.035,zone.d+.09)
  block(p,zone.color,zone.x,.025,zone.z,zone.w,.032,zone.d)
  for(const side of [-1,1])block(p,milk,zone.x+side*(zone.w*.5-.05),.046,zone.z,.075,.016,zone.d-.14)
 }
 const path=nurseryLayout.path
 block(p,0xe5bf8d,path.x,.016,path.z,path.w,.038,path.d)
 for(let i=0;i<6;i++){
  const tile=path.z-path.d*.5+(i+.5)*path.d/6
  block(p,i%2?0xf1d4a1:milk,path.x,.037,tile,path.w-.25,.027,path.d/6-.06)
 }
 const court=nurseryLayout.court
 shape(p,clock,0xffd68c,court.x,.012,court.z,court.r,.032,court.r)
 shape(p,clock,0xf9e9c7,court.x,.031,court.z,court.r-.10,.024,court.r-.10)
 // Rear step joins the school entrance without narrowing the gate.
 block(p,0xe5bf8d,0,.016,-3.13,2.45,.041,1.15)
}
export function boksulYard(home:T.Scene){
 const lawn=group(home,yardCenter.x/span,0,yardCenter.z/span)
 lawn.name='boksul-yard'
 lawn.scale.set(1/span,1/rise,1/span)
 build(lawn,'grounds',grounds)
 build(lawn,'school',school)
 build(lawn,'fence',fence)
 build(lawn,'slide',slide)
 build(lawn,'blocks',blocks)
 sign(lawn)
 return lawn
}
