import * as T from 'three'
import {advanceRound,bumperFrame,followFrame,type BumperPacket,bumperRound,bumperStatus,bumperSeconds,boostSeconds} from '../../world/park/bumper.ts'
import type {friend} from '../people/friends.ts'
import {group,box,shape,batch} from '../pets/toys.ts'
import {cut,panel} from './transport.ts'
import {carve} from '../parts/carvings.ts'

type Rider=ReturnType<typeof friend>
const dark=0x282842,tyre=0x292638,steel=0xa9c9da,ivory=0xfff4d9,gold=0xffc33c
const pink=0xf04564,blue=0x317bd5,teal=0x29b79b,grape=0x8c57c4
const paints=[pink,blue,teal,grape],sides=[-1,1],pi=Math.PI
const bar=new T.CylinderGeometry(1,1,1,10),bead=new T.IcosahedronGeometry(1,1)
const flat=new T.BoxGeometry(),tyreRim=new T.TorusGeometry(1,.139,10,32)
const wheelRim=new T.TorusGeometry(.37,.041,8,30)
const up=new T.Vector3(0,1,0)
const mount={seat:.599},seatZ=-.16
type Point=[number,number,number]
function rod(p:T.Group,c:number,from:Point,to:Point,r:number){
 const a=new T.Vector3(...from),line=new T.Vector3(...to).sub(a)
 const mid=a.addScaledVector(line,.5)
 const part=shape(p,bar,c,mid.x,mid.y,mid.z,r,line.length(),r)
 part.quaternion.setFromUnitVectors(up,line.normalize())
}
function light(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 return shape(p,bead,c,x,y,z,r,r,r)
}

function rink(parent:T.Group){
 const p=group(parent)
 p.name='bumper-rink'
 shape(p,flat,0x213453,0,-.141,0,17,.26,12)
 for(let i=0;i<16;i++)for(let j=0;j<11;j++){
  shape(p,flat,(i+j)%2?0x4e91a1:0x549aa6,i-7.5,-.012,j-5,.995,.024,.995)
 }
 // A painted central medallion and lightning flashes in each starting lane.
 for(const [r,c,y] of [[2.18,ivory,.002],[2.078,0x367581,.004],[1.801,0x58adad,.006]] as const)
  shape(p,bar,c,0,y,0,r,.002,r)
 panel(p,gold,[[-.11,-1.541],[.297,-.421],[1.446,-.445],[.531,.226],[.911,1.257],[0,.654],[-.911,1.257],[-.531,.226],[-1.446,-.445],[-.297,-.421]],.003,.009)
 for(const s of sides){
  for(const t of sides){
   const stripe=group(p,4.573*s,.006,t*2.866)
   stripe.rotation.y=s*t*.427
   panel(stripe,0x89c9c2,[[-.893,-.779],[.451,-.777],[.044,-.112],[.913,-.112],[-.329,1.087],[-.028,.256],[-1,.257]],.003,0)
  }
  for(const [horizontal,n] of [[true,17],[false,12]] as const){
   const wall=group(p,horizontal?0:s*8.34,0,horizontal?s*5.84:0)
   wall.rotation.y=horizontal?(s===1?0:pi):s*pi/2
   const length=horizontal?17:11.36
   shape(wall,flat,dark,0,.261,0,length,.528,.294)
   for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*length
    box(wall,j%2?pink:ivory,x,.28,-.035,length/n-.013,.361,.25)
    box(wall,j%2?0xc53252:steel,x,.508,0,length/n-.014,.141,.307)
    light(wall,j%2?gold:ivory,x,.614,0,.084)
   }
   for(const dx of sides){
    shape(wall,flat,0xffd160,dx*length*.237,.007,-.444,length*.427,.006,.04)
   }
  }
 }
 batch(p)
}

// Compress each rigid assembly into one draw, sharing car moulds on re-entry.
const shells=new Map<string,T.BufferGeometry>()
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.47})
function mould(parent:T.Group,name:string,key:string,build:(p:T.Group)=>void){
 let geometry=shells.get(key)
 if(!geometry){
  const rig=new T.Group(),positions:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
  build(rig)
  rig.updateMatrixWorld(true)
  const normal=new T.Matrix3(),v=new T.Vector3()
  rig.traverse(m=>{
   if(!(m instanceof T.Mesh))return
   const g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal')
   const offset=positions.length/3,c=(m.material as T.MeshStandardMaterial).color
   normal.getNormalMatrix(m.matrixWorld)
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(positions,positions.length)
    v.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(normals,normals.length)
    colors.push(c.r,c.g,c.b)
   }
   for(let i=0;i<(g.index?.count??p.count);i++)indices.push(offset+(g.index?g.index.getX(i):i))
  })
  geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  shells.set(key,geometry)
 }
 const mesh=new T.Mesh(geometry,enamel)
 mesh.name=name
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh)
 return mesh
}

function chassis(p:T.Group,dye:number){
 // A continuous rubber impact ring surrounds the footwell and tapered nose.
 const bumper=shape(p,tyreRim,tyre,0,.161,0,.919,.953,1.013)
 bumper.rotation.x=pi/2
 panel(p,steel,[[-.56,-.741],[-.788,-.348],[-.837,.281],[-.614,.672],[-.35,.875],[.35,.875],[.614,.672],[.837,.281],[.788,-.348],[.56,-.741]],.14,.237)
 panel(p,dark,[[-.448,-.741],[-.786,-.324],[-.783,.362],[-.534,.681],[.534,.681],[.783,.362],[.786,-.324],[.448,-.741]],.081,.316)
 for(const s of sides){
  const side=group(p,s*.667,0,0)
  side.rotation.y=pi/2
  cut(side,dye,[[-.733,.367],[-.672,.647],[-.451,.716],[.192,.597],[.508,.862],[.73,.897],[.714,.358]],.255,.047)
  cut(side,ivory,[[-.631,.558],[-.218,.502],[.301,.494],[.568,.672],[.277,.568],[-.238,.56]],.018,.005,0,0,s*.178)
  cut(side,dye,[[.178,.611],[.487,.865],[.789,1.025],[.678,.59]],.094,.037,0,0,s*.049)
  rod(side,steel,[.194,.634,s*.049],[.772,1.044,s*.049],.039)
  light(side,0xff643d,.676,.602,s*.112,.081)
  box(p,dark,s*.403,.377,.25,.253,.052,.37)
 }
 cut(p,dye,[[-.639,.368],[-.595,.614],[-.439,.778],[-.157,.833],[.157,.833],[.439,.778],[.595,.614],[.639,.368]],.364,.055,0,0,.667)
 for(const s of sides){
  box(p,steel,s*.449,.62,.901,.231,.169,.083)
  box(p,0xfff4ad,s*.449,.624,.948,.161,.106,.046)
  for(let i=0;i<3;i++)box(p,dark,.089*s,.456+i*.057,.908,.172,.028,.023)
  box(p,ivory,s*.11,.899,.655,.087,.021,.423).rotation.x=.014
 }
 carve('spark',p,gold,0,.719,.914,.092,.112,.022)
 rod(p,steel,[0,.53,.583],[0,mount.seat+.326,.314],.063)
 box(p,steel,0,.572,-.728,1.08,.355,.173)
}
function seat(p:T.Group){
 box(p,0x472a3c,0,.472,seatZ,1.024,.215,.656)
 box(p,0x82444f,0,.548,seatZ,.956,.105,.6)
 const back=group(p,0,.799,-.542)
 back.rotation.x=-.13
 cut(back,0x482636,[[-.491,-.277],[-.491,.287],[-.396,.377],[.396,.377],[.491,.287],[.491,-.277]],.155,.054)
 for(let i=-2;i<=2;i++)box(back,0x9b5054,i*.174,.051,.126,.161,.526,.083)
}
function steering(p:T.Group){
 shape(p,wheelRim,tyre,0,0,0)
 for(const s of sides)rod(p,steel,[0,0,0],[s*.357,.016,0],.035)
 rod(p,steel,[0,0,0],[0,-.366,0],.031)
 shape(p,bar,gold,0,0,0,.092,.098,.092).rotation.x=pi/2
}
function aerial(p:T.Group,dye:number){
 rod(p,steel,[0,0,0],[0,1.406,0],.022)
 rod(p,dark,[0,0,0],[0,.318,0],.045)
 cut(p,dye,[[0,1.112],[.436,1.239],[.006,1.384]],.042,.012)
 light(p,gold,0,1.412,0,.081)
}

function robot(p:T.Group,dye:number){
 // The three automated drivers have enamel helmets, a visor and jointed mitts.
 box(p,dye,0,.965,seatZ,.541,.611,.501)
 cut(p,dye,[[-.462,1.238],[-.478,1.62],[-.373,1.813],[-.177,1.901],[.177,1.901],[.373,1.813],[.478,1.62],[.462,1.238],[.303,1.188],[-.303,1.188]],.617,.113,0,0,seatZ)
 cut(p,dark,[[-.443,-.052],[-.401,.139],[-.301,.177],[.301,.177],[.401,.139],[.443,-.052],[.349,-.162],[-.349,-.162]],.088,.042,0,1.527,.264)
 box(p,ivory,0,2.018,seatZ,.172,.027,.61)
 for(const s of sides){
  box(p,0x82fdf1,s*.176,1.522,.36,.061,.172,.023)
  const elbow:Point=[s*.468,.799,-.032]
  rod(p,dark,[s*.22,1.037,seatZ],elbow,.092)
  rod(p,steel,elbow,[s*.37,.923,.31],.079)
  light(p,ivory,s*.37,.923,.31,.108)
  shape(p,bar,steel,s*.589,1.429,seatZ,.174,.073,.174).rotation.z=pi/2
  shape(p,bar,dark,s*.63,1.429,seatZ,.114,.033,.114).rotation.z=pi/2
 }
}
function car(parent:T.Group,dye:number,i:number){
 const root=group(parent),cab=group(root)
 root.name='bumper-car'
 mould(cab,'bumper-hull','hull-'+dye,p=>chassis(p,dye))
 mould(cab,'bumper-seat','seat',seat)
 const wheel=mould(cab,'bumper-wheel','wheel',steering)
 wheel.position.set(0,mount.seat+.326,seatZ+.472)
 const flag=mould(cab,'bumper-aerial','aerial-'+dye,p=>aerial(p,dye))
 flag.position.set(.575,.848,-.649)
 const bot=i?mould(cab,'bumper-bot','bot-'+dye,p=>robot(p,dye)):null
 const shadow=shape(root,bar,0x2c5866,0,.023,0,.962,.015,1.026)
 shadow.castShadow=false
 return {root,cab,wheel,flag,bot}
}

function flashPool(parent:T.Group){
 const pool=Array.from({length:7},()=>{
  const root=group(parent)
  root.name='bumper-sparks';root.visible=false
  const burst=mould(root,'bumper-burst','burst',p=>{
   for(let j=0;j<10;j++){
    const a=j*pi/5
    const glint=group(p)
    glint.rotation.y=a
    carve('spark',glint,j%2?ivory:gold,0,j%3*.122,.433+j%2*.253,.091,.158,.032).rotation.x=.793
   }
  })
  const star=carve('spark',root,gold,0,.571,0,.291,.419,.058)
  star.rotation.x=-.746
  return {root,burst,star,age:1,strength:1}
 })
 let cursor=0
 function tick(dt:number,hits:ReturnType<typeof bumperRound>['hits']){
  for(const hit of hits.slice(-pool.length)){
   const fx=pool[cursor]!
   cursor=(cursor+1)%pool.length
   fx.root.position.set(hit.x,.498,hit.z)
   fx.star.visible=hit.scored
   fx.age=0;fx.strength=.79+Math.min(.74,hit.strength*.051)
  }
  for(const fx of pool){
   fx.age+=dt
   const t=fx.age/.396
   fx.root.visible=t<1
   if(!fx.root.visible)continue
   fx.burst.scale.setScalar((.46+1.8*t)*fx.strength*(1-t**4))
   fx.burst.position.y=.572*Math.sin(t*pi)
   fx.burst.rotation.y=t*.839
   fx.star.position.y=.591+2.343*t
   fx.star.scale.setScalar(.39*(1-t*t))
  }
 }
 return tick
}

export function bumper(parent:T.Group){
 rink(parent)
 const cars=paints.map((c,i)=>car(parent,c,i))
 const marker=group(parent)
 marker.name='bumper-marker'
 marker.rotation.x=-.9
 const arrow:[number,number][]=[[-.384,.173],[0,.076],[.384,.173],[0,-.253]]
 cut(marker,dark,arrow,.078,.051)
 cut(marker,gold,arrow,.055,.016,0,0,.091)
 const flames=cars.map(({cab})=>{
  const effect=group(cab,0,.438,-.919)
  for(const s of sides)carve('flame',effect,gold,.31*s,0,0,.095,.348,.09).rotation.x=-pi/2
  return effect
 })
 const flashes=flashPool(parent)
 let drivers:Rider[]=[],slot=0,game=bumperRound(),held=false
 let input={x:0,z:0,boost:0,follow:false}
 function draw(t:number){
  for(const [i,model] of cars.entries()){
   const c=game.cars[i]!
   model.root.position.set(c.x,0,c.z)
   model.root.rotation.y=c.yaw
   model.wheel.rotation.z=-.36*c.steer
   const rock=Math.sin(c.jolt*26)*c.jolt
   model.cab.rotation.x=.175*rock
   model.cab.rotation.z=-.042*c.steer+.24*rock
   model.flag.rotation.z=.082*Math.sin(4*t+i)+.369*rock
   const actor=drivers[i]
   if(model.bot)model.bot.visible=!actor
   if(actor){
    actor.root.visible=true
    actor.landPose('car',mount,t,c.steer)
   }
   const boost=flames[i]!
   boost.visible=c.recharge>boostSeconds-.36
   boost.scale.z=1+.207*Math.sin(t*32)
  }
  const driver=game.cars[slot]!
  marker.visible=!!drivers.length
  marker.position.set(driver.x,3.257+.098*Math.sin(5*t),driver.z)
 }
 function start(actor:Rider,others:Rider[]=[],seat=0){
  stop()
  drivers=others.slice(0,3)
  slot=Number.isInteger(seat)&&seat>=0&&seat<=drivers.length?seat:0
  drivers.splice(slot,0,actor)
  drivers.forEach(({root},i)=>{
   cars[i]!.cab.add(root)
   root.position.set(0,0,seatZ)
   root.rotation.set(0,0,0)
   root.scale.setScalar(1)
  })
  draw(0)
 }
 function step(dt:number,x:number,z:number,boost:boolean,others:(BumperPacket|undefined)[]=[],view=0){
  if(!drivers.length||!game.remaining)return bumperStatus(game,slot)
  if(slot===0)advanceRound(game,dt,x,z,boost,others,view!==0)
  else{
   const len=Math.max(Math.hypot(x,z),1)
   if(!Number.isFinite(len))x=z=0
   const pressed=boost&&Math.hypot(x,z)>.14
   input={x:x/(len||1),z:z/(len||1),follow:view!==0,boost:input.boost+(pressed&&!held?1:0)}
   held=pressed
   followFrame(game,others[0],dt)
  }
  if(dt>0&&Number.isFinite(dt))flashes(Math.min(dt,.039),game.hits)
  draw(bumperSeconds-game.remaining)
  return bumperStatus(game,slot)
 }
 function packet():BumperPacket|undefined{
  if(drivers.length>1)return slot?input:bumperFrame(game)
 }
 function camera(view:number,eye:T.Vector3,look:T.Vector3){
  const actor=drivers[slot]
  if(!actor)return
  actor.root.visible=view!==1
  marker.visible=view===0
  if(view===0)return
  const car=cars[slot]!.root
  // Keep the camera level as the body rocks on impact. Move just behind the
  // steering wheel for the driver's view, above the antenna for the chase.
  if(view===1){
   eye.set(0,1.58,-.31)
   look.set(0,.79,3.54)
  }else{
   eye.set(0,4.41,-5.35)
   look.set(0,.83,1.08)
  }
  car.localToWorld(eye)
  car.localToWorld(look)
 }
 function stop(){
  for(const rider of drivers){
   const {root}=rider
   root.removeFromParent()
   root.visible=true
   root.position.set(0,0,0)
   root.rotation.set(0,0,0)
   root.scale.setScalar(1)
   rider.animate(0,0,false)
  }
  drivers=[];slot=0;held=false;input={x:0,z:0,boost:0,follow:false}
  game=bumperRound()
  flashes(1,[])
  draw(0)
 }
 function idle(time:number){if(!drivers.length)draw(time)}
 idle(0)
 return {start,step,stop,idle,packet,camera}
}
