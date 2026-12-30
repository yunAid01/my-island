import * as T from 'three'
import {group,box,shape} from '../../pets/toys.ts'
import {cut,panel} from '../transport.ts'
import {carve} from '../../parts/carvings.ts'
import {dark,tyre,steel,ivory,gold,sides,pi,bar,tyreRim,mount,seatZ,light,mould,seat} from './parts.ts'

const wheelRim=new T.TorusGeometry(.37,.041,8,30)
const up=new T.Vector3(0,1,0)
type Point=[number,number,number]
function rod(p:T.Group,c:number,from:Point,to:Point,r:number){
 const a=new T.Vector3(...from),line=new T.Vector3(...to).sub(a)
 const mid=a.addScaledVector(line,.5)
 const part=shape(p,bar,c,mid.x,mid.y,mid.z,r,line.length(),r)
 part.quaternion.setFromUnitVectors(up,line.normalize())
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
export function car(parent:T.Group,dye:number,i:number){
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
