import {forms} from './forms.ts'
import {ridingLimbs} from './rider.ts'
import * as T from 'three'
import {group,oval,shape} from './toys.ts'
const hair=0x30202a,skin=0xffd3aa,ink=0x341d26
export function friend(scene:T.Scene,park:boolean){
 const root=group(scene),body=group(root),head=group(body,0,1.36,0)
 const cloth=park?0xa8dc65:0x52bddc
 oval(body,cloth,0,.63,0,.43,.43,.34)
 oval(body,0xfff0cd,0,.86,0,.41,.115,.34)
 oval(body,0xffc64e,0,.69,.336,.065)
 oval(head,skin,0,0,0,.74,.57,.61)
 oval(head,hair,0,.19,-.11,.775,.6,.64)
 const eyes=group(head),legs:T.Group[]=[],arms:T.Group[]=[]
 for(const s of [-1,1]){
  oval(head,skin,s*.703,-.04,0,.12,.15,.11)
  oval(head,0xfa8a7a,s*.435,-.136,.479,.106,.055,.035).rotation.y=s*.58
  const eye=group(eyes,s*.258,.006,.574)
  eye.rotation.y=s*.34
  eye.rotation.z=s*(park?.03:.18)
  oval(eye,ink,0,0,0,.116,park?.102:.065,.034)
  oval(eye,0xfffcea,0,.012,.021,park?.087:.04,park?.071:.022,.018)
  if(!park) oval(eye,ink,0,.089,0,.145,.019,.03)
  const fringe=oval(head,hair,s*(park?.33:.305),.436,.347,.398,.21,.25)
  fringe.rotation.z=s*(park?.14:-.39)
  if(park)oval(head,hair,s*.57,-.055,-.37,.257,.27,.262)
  shape(head,forms.lock,hair,s*.36,.446,.353,s*.42,.44,.7).rotation.y=s*.44
  oval(body,0xfff1d4,s*.284,.871,.192,.134,.088,.122)
  const arm=group(body,s*.377,.81,0)
  oval(arm,cloth,0,-.09,0,.137,.18,.14)
  oval(arm,skin,0,-.263,0,.119,.149,.12)
  const leg=group(body,s*.18,.4,0)
  oval(leg,0x465074,0,-.133,0,.135,.18,.14)
  oval(leg,park?0xcb5449:0x664331,0,-.27,.05,.148,.122,.21)
  oval(leg,0xffe7bd,0,-.334,.061,.149,.066,.213)
  oval(leg,0xfff5d8,0,-.197,.168,.102,.027,.035)
  arms.push(arm); legs.push(leg)
 }
 if(park){
  oval(head,hair,0,.444,.466,.197,.205,.144)
  oval(head,ink,0,-.182,.586,.119,.088,.024)
  oval(head,0xf27178,0,-.199,.6,.084,.052,.018)
  oval(head,0xffbb48,.531,.452,.51,.082)
 }else{
  const path=new T.QuadraticBezierCurve3(new T.Vector3(-.15,-.163,.583),new T.Vector3(.04,-.259,.619),new T.Vector3(.155,-.117,.59))
  shape(head,new T.TubeGeometry(path,12,.019,6,false),ink,0,0,0)
 }
 let phase=0
 const seated=ridingLimbs(root,park)
 return {root,ridePose(t:number,inverse:T.Quaternion,sit=1){
  seated.rig.visible=true
  body.position.y=0;body.rotation.y=0;head.position.y=1.36
  head.rotation.set(-.105+.025*Math.sin(2*t),.12*Math.sin(t*1.31),.024*Math.sin(t*1.8))
  eyes.scale.y=t%4.1<.12?.09:1
  arms.forEach(o=>o.visible=false);legs.forEach(o=>o.visible=false)
  seated.pose(inverse,sit)
 },animate(t:number,walk:number,wave:boolean,distance=0){
  seated.rig.visible=false;head.rotation.y=0
  arms.forEach(o=>o.visible=true);legs.forEach(o=>o.visible=true)
  phase=(phase+distance*Math.PI/0.87)%(Math.PI*2)
  const swing=Math.sin(phase)*walk
  body.position.y=-.046*swing*swing
  body.rotation.y=-.09*swing
  head.position.y=1.36+.012*Math.sin(t*3)
  head.rotation.x=-.22+.035*Math.sin(3*t)
  head.rotation.z=wave?.13*Math.sin(t*7):swing*.045
  eyes.scale.y=t%4.1<.12?.09:1
  legs.forEach((leg,i)=>{
   const s=i?1:-1
   leg.position.y=.4+.085*Math.max(0,s*Math.cos(phase))*walk
   leg.rotation.x=-s*swing*.59
   arms[i]!.rotation.x=s*swing*.52
   arms[i]!.rotation.z=wave&&i?2.45+.39*Math.sin(t*16):s*.255
  })
 }}
}
