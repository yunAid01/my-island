import * as T from 'three'
import {islandNow} from '../../island-time.ts'
import {homeAt,rideAt,rideCoast,rideShot,rideStart,treadmill,type RideShot} from '../../world/travel/island-ride.ts'
import {kit} from '../city/city-kit.ts'
import {citySky} from '../city/city-sky.ts'
import {carGap,carLength,cityTrain} from '../city/city-train.ts'
import {catenary,countryIsland,railTop,track,windmill} from '../atlas/journey-country.ts'
import {keyLight,nightGlow,nightGrade} from '../sky/nightfall.ts'
import {openSea} from './open-sea.ts'
import {cabinLight} from './train-light.ts'
import {isletPeriod,islets,pierStep,spanPeriod,viaduct} from './sea-line.ts'

// The ride itself: 꾸익역, the fields and an endless sea, under the island's own hour.
const {sin,cos,PI}=Math,seaLevel=-3.2,pitch=carLength+carGap
const captions:Record<RideShot,string>={platform:'꾸익역',window:'꾸익섬 들판',side:'바다 위 철길',chase:'바다 위 철길',waves:'창밖은 온통 바다'}
export function islandRide(to:string){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,480),look=new T.Vector3(),eye=new T.Vector3()
 const sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),dome=citySky(scene);scene.add(sky,sun)
 ;(scene.fog as T.Fog).near=90;(scene.fog as T.Fog).far=235
 const k=kit(),hub=windmill(countryIsland(k,scene,to));track(k,-30,rideCoast);catenary(k,-28,rideCoast-8);scene.add(k.mesh('ride-country'))
 const sea=openSea(scene,seaLevel,rideCoast,pierStep),spans=viaduct(),near=islets(),far=near.clone();scene.add(spans,near,far)
 const gulls=Array.from({length:6},(_,i)=>{const g=kit();for(const s of [-1,1])g.box(0xfaf7ef,s*.35,0,0,.7,.04,.18,0,0,s*.35);g.ball(0xfaf7ef,0,0,0,.12,.1,.22,6);const m=g.mesh('ride-gull');scene.add(m);return {m,i}})
 const train=cityTrain(3,1,to);train.position.y=railTop;scene.add(train)
 const cabin=cabinLight(train),heaven=scene.getObjectByName('city-sky')!
 const glow=nightGlow(scene),grade=nightGrade(islandNow()),key=new T.Vector3()
 let minute=-1e9
 function hour(t:number){
  if(Math.abs(t-minute)<20)return
  minute=t;nightGrade(islandNow(),grade);dome.set(grade);sea.set(grade);glow(grade.night)
  sky.color.copy(grade.sky);sky.groundColor.copy(grade.ground);sky.intensity=2.1*grade.skyI
  sun.color.copy(grade.sun);sun.intensity=2.6*grade.sunI;sun.position.copy(keyLight(grade,key)).multiplyScalar(50);cabin.intensity=.6+2.2*grade.night
 }
 function shoot(shot:RideShot,x:number,s:number,d:1|-1){
  const car=x-d*pitch,drift=s%6
  if(shot==='platform'){eye.set(rideStart+10.4,1.95,3.5);look.set(d>0?x+Math.min(9,s*1.4+1):x+5.5,1.5,.3)}
  // In through the panorama glass: the traveller, their pets and the seats behind.
  else if(shot==='window'){eye.set(car+d*(3.7-.09*s),2.35,d*7);look.set(car-d*.2,railTop+1.45,0)}
  else if(shot==='side'){eye.set(x+d*(17-1.1*drift),6.4-.35*drift,d*(23-.7*drift));look.set(x-d*4,.6,0)}
  else if(shot==='chase'){eye.set(x-d*(27-.8*drift),7.6-.3*drift,d*(8.5-1.1*drift));look.set(x+d*22,.6,0)}
  else {eye.set(car+d*(2.7-.16*drift),2.2,d*5.4);look.set(car-d*.1,railTop+1.5,0)}
 }
 return {scene,camera,seat:train.userData.seat as T.Group,
  /** seconds: time on the way. Returns the caption for this moment. */
  frame(seconds:number,home:boolean,t:number,aspect:number){
   const x=home?homeAt(seconds):rideAt(seconds),d=home?-1:1,seaFrom=7.8,shot=rideShot(x,home?0:seconds-seaFrom)
   hour(t);dome.tick(t);sea.tick(t,x);hub.rotation.z=t*1.2
   train.position.x=x+(home?-pitch*2:0);train.rotation.y=home?PI:0
   train.position.y=railTop+.012*sin(t*17)*Math.min(1,Math.abs(x-rideStart)/20);train.rotation.z=.0022*sin(t*2.1)
   spans.position.x=treadmill(x,rideCoast,spanPeriod,150)
   near.position.x=rideCoast+treadmill(x,0,isletPeriod*2,isletPeriod+rideCoast+130);far.position.x=rideCoast+isletPeriod+treadmill(x,0,isletPeriod*2,isletPeriod*2+rideCoast+130)
   gulls.forEach(({m,i})=>{const a=t*.4+i*1.05;m.position.set(Math.max(x,rideCoast+14)+6+cos(a)*(10+i*2),5+i*.7+sin(t*1.3+i)*.4,-d*9+sin(a)*(7+i));m.rotation.set(0,-a,sin(t*4+i)*.3)})
   shoot(shot,home?x-pitch*2:x,home||shot==='platform'?seconds:shot==='window'?seconds-4.5:seconds-seaFrom,d)
   camera.position.copy(eye);heaven.position.copy(eye);camera.lookAt(look);camera.aspect=aspect;camera.fov=aspect<1?60:46;camera.updateProjectionMatrix()
   return shot==='platform'?home?'꾸익역 도착':'꾸익역 출발':captions[shot]
  },
  dispose(){scene.traverse(o=>{const m=o as T.Mesh;if(!m.isMesh)return;m.geometry.dispose();for(const q of [m.material].flat())q.dispose()})}
 }
}
