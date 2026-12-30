import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {atelierMesh} from '../../atelier/atelier.ts'
import {cut} from '../../vehicles/transport.ts'
import {carve} from '../../parts/carvings.ts'
import {promenadePlanters} from '../../../world/park/park-footprints.ts'
import {pi,sides,plum,berry,teal,honey,cream,navy,gem,wheel,block,paint} from './paint.ts'

export function stall(ticket:boolean){
 const g=new T.Group()
 const color=ticket?teal:berry
 const x=ticket?-20.24:20.24
 const body=group(g,x,0,2.91)
 body.rotation.y=pi/2
 for(const s of sides){
  block(body,plum,s*.931,1.623,-.414,.105,2.725,.102)
  block(body,cream,s*.931,1.723,.565,.107,2.02,.099)
  const axle=group(body,s*.776,.37,.755)
  shape(axle,wheel,navy,0,0,0,.393,.393,1.24)
  for(let j=0;j<4;j++)block(axle,honey,0,0,0,.05,.708,.076).rotation.z=j*pi/4
  shape(axle,gem,plum,0,0,.049,.116,.116,.094)
 }
 block(body,cream,0,.936,0,2.18,1.034,1.368)
 block(body,plum,0,1.471,0,2.436,.123,1.605)
 block(body,honey,0,1.55,0,2.474,.062,1.619)
 for(let k=-5;k<=5;k++){
  if(k%2)block(body,color,k*.198,.936,.691,.188,.98,.033)
  const roof=group(body,k*.22,2.967,.104)
  for(const s of sides){
   block(roof,k%2?color:cream,0,0,s*.476,.218,.086,1.146).rotation.x=s*.55
   cut(roof,k%2?color:cream,[[-.102,0],[.102,0],[.1,-.166],[.069,-.211],[0,-.236],[-.072,-.21],[-.102,-.164]],.064,.008,0,-.266,s*.942)
  }
 }
 if(ticket){
  block(body,navy,0,2.094,-.49,1.84,1.125,.115)
  for(const s of sides){
   block(body,0x91deda,s*.441,2.073,-.401,.759,.886,.036)
   block(body,cream,s*.441,2.162,-.359,.078,.572,.023).rotation.z=-.569
  }
  // Notched, perforated ticket with an embossed star.
  cut(body,honey,[[-.847,.35],[.85,.35],[.85,.096],[.727,0],[.85,-.096],[.85,-.35],[-.847,-.35],[-.847,-.096],[-.73,0],[-.847,.096]],.116,.024,0,3.207,.671)
  for(let j=-1;j<=1;j++)block(body,plum,.449,3.207+j*.213,.736,.048,.112,.032)
  carve('spark',body,berry,-.181,3.207,.762,.349,.297,.061)
  for(let j=0;j<6;j++)block(body,j%2?honey:cream,-.526,1.595+j*.023,.459,.526,.024,.332).rotation.y=j*.076
  shape(body,gem,honey,.505,1.681,.525,.212,.167,.212)
  block(body,plum,.505,1.595,.525,.467,.06,.431)
 }else{
  for(const [x,y,z,k] of [[-.464,1.57,.18,.522],[.365,1.57,.21,.457],[0,2.933,.711,.86]] as const){
   const box=group(body,x,y,z)
   box.scale.setScalar(k)
   cut(box,cream,[[-.458,.863],[.458,.863],[.346,0],[-.346,0]],.567)
   for(let j=-1;j<=1;j++)block(box,berry,j*.257,.425,.318,.119,.832,.035).rotation.z=-j*.1
   for(let j=0;j<16;j++){
    const a=j*2.4
    shape(box,gem,j%3?cream:honey,.412*Math.sin(a),.869+.238*(1-Math.abs(Math.sin(a))),.203*Math.cos(a),.14,.143,.132)
   }
  }
 }
 return paint(g,ticket?'park-ticket-booth':'park-popcorn-cart')
}
export function gardens(root:T.Group){
 const beds=new T.Group()
 const blossoms:{x:number,z:number,scale:number}[]=[]
 function strip(x:number,z:number,w:number,d:number){
  // Layered terracotta/ivory masonry with actual narrow inset joints,
  // built on the pre-existing planter footprint.
  const alongX=w>d,span=alongX?w:d,n=Math.ceil(span/.48)
  block(beds,0x896653,x,-.022,z,w,.29,d)
  for(let j=0;j<n;j++)for(const side of [-1,1]){
   const u=((j+.5)/n-.5)*span
   const tone=[0xb57f6c,0xc49276,0xd0a286,0xc18e79][j%4]!
   block(beds,tone,x+(alongX?u:side*(w/2-.037)),.127,z+(alongX?side*(d/2-.037):u),
     alongX?span/n-.014:.074,.145,alongX?.074:span/n-.014)
  }
  block(beds,0xe8d8b5,x,.221,z,w,.078,d)
  block(beds,0x4c7650,x,.25,z,w-.13,.05,d-.13)
  const density=Math.ceil(span/.39)
  for(let j=0;j<density;j++){
   const u=(j+.5)/density-.5
   for(const row of (Math.min(w,d)>.75?[-1,1]:[0])){
    const cross=row*.18
    blossoms.push({x:x+u*(alongX?w-.34:0)+(alongX?0:cross),
      z:z+u*(alongX?0:d-.34)+(alongX?cross:0),scale:.68+.14*Math.cos(j*3.47+row)})
   }
  }
 }
 for(const p of promenadePlanters)strip(p.x,p.z,p.w,p.d)
 root.add(paint(beds,'park-planters'))
 const tmp=new T.Object3D()
 function plants(kind:'marigold'|'starcup',places:typeof blossoms){
  const model=atelierMesh(kind)
  const mesh=new T.InstancedMesh(model.geometry,model.material,places.length)
  mesh.name='park-'+kind
  places.forEach(({x,z,scale},i)=>{
   tmp.position.set(x,.50,z)
   tmp.rotation.y=i*1.647
   tmp.scale.setScalar(scale)
   tmp.updateMatrix()
   mesh.setMatrixAt(i,tmp.matrix)
  })
  mesh.receiveShadow=mesh.castShadow=true
  root.add(mesh)
 }
 plants('marigold',blossoms.filter((_,i)=>i%2===0))
 plants('starcup',blossoms.filter((_,i)=>i%2===1))
}
