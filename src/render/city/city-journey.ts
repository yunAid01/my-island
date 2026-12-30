import * as T from 'three'
import {kit,signBoard,type Kit} from './city-kit.ts'
import {carGap,carLength,cityTrain} from './city-train.ts'
import {catenary,coastA,country,countryIsland,ink,railTop,rand,stone,track,windmill,wood} from '../atlas/journey-country.ts'
import {movingSea} from '../atlas/journey-scenery.ts'

// The rail trip between 꾸익역 and 미래도시 중앙역, staged like a voyage:
// a country platform, island fields, a long viaduct over the sea and the
// city skyline with its vaulted station. The line runs along +x.
const {sin,cos,PI,min,max}=Math
export const journeyLength=262,journeySeconds=12
const cityStop=journeyLength-8,coastB=176
const trim=0xeef3f1

function seaCrossing(k:Kit,root:T.Object3D){
 const piers:[number,number][]=[];for(let x=coastA+6;x<coastB;x+=9)piers.push([x,0])
 piers.push([130,-34])
 const water=movingSea(700,500,journeyLength/2,-3.2,[coastA+1,coastB],piers)
 root.add(water.sea)
 // Viaduct deck with parapets, piers and arches rising out of the water.
 const len=coastB-coastA,cx=(coastA+coastB)/2
 k.box(0xd9d2c2,cx,-.4,0,len+2,.8,4.6)
 for(const s of [-1,1]){k.box(0xe8e2d4,cx,.45,s*2.2,len+2,.5,.22);for(let x=coastA;x<=coastB;x+=3)k.box(0xd9d2c2,x,.75,s*2.2,.3,.12,.3)}
 for(let x=coastA+6;x<coastB;x+=9){
  k.cyl(0xc9c3b6,x,-2.1,0,1.2,2.6,12,.8)
  k.box(0xc9c3b6,x,-.95,0,1.6,.3,4.4)
  const arc=new T.TorusGeometry(4.5,.4,6,18,PI);k.geo(arc,0xd9d2c2,x+4.5,-5.3,1.9);k.geo(arc,0xd9d2c2,x+4.5,-5.3,-1.9)
 }
 for(let x=coastA+9;x<coastB;x+=18){k.cyl(ink,x,1.6,2.2,.06,2.2,8);k.ball(0xfff1c2,x,2.8,2.2,.22)}
 // A lighthouse rock, sailboats and buoys mark the open water.
 k.ball(0x8b8a84,130,-3.4,-34,6,3,4,8);k.ball(0x9b9890,133,-3,-32,3,2.5,3,8)
 for(let i=0;i<4;i++)k.cyl(i%2?0xe8585a:0xfaf7ef,130,-1+i*1.4,-34,1-i*.1,1.4,14,.92)
 k.cyl(0xfff6d0,130,4.5,-34,.6,1,10);k.cyl(0xe8585a,130,5.3,-34,.75,.5,10,.1)
 for(const [x,z,c] of [[112,-46,0xe8585a],[150,28,0x3f9e98],[165,-60,0xffd36a]] as const){
  k.box(0xfaf7ef,x,-2.8,z,3,.6,1.1);k.box(c,x,-2.55,z,3.1,.12,1.15)
  k.cyl(0x8a6542,x,0,z,.06,5,6)
  k.box(0xfffdf6,x+.7,0,z,1.4,4,.03,0,0,.0);k.box(0xfffdf6,x-.5,-.5,z,.9,3,.03)
 }
 for(let i=0;i<6;i++)k.cyl(i%2?0xe8585a:0xffd36a,coastA+10+i*12,-2.9,i%2?9:-9,.3,.7,8,.4)
 return water.time
}

function city(k:Kit,root:T.Object3D){
 k.box(0xdcd6cb,(coastB+journeyLength+60)/2,-.5,0,journeyLength+60-coastB,1,160)
 k.box(0xb9b2a4,coastB,-1.9,0,1,3,160)
 // Skyline: towers rise toward the station, each with window bands.
 for(let i=0;i<30;i++){
  const side=i%2?1:-1,x=coastB+8+(i>>1)*6.2+rand(i)*3,z=side*(12+rand(i+1)*30)
  const h=6+(x-coastB)*.22+rand(i+2)*10,w=4+rand(i+3)*4,c=[0x9fb8cc,0xb8c9d6,0xa9c3c9,0xc2cbd8,0xd8c4ae][i%5]!
  k.box(c,x,h/2,z,w,h,w)
  for(let y=1.6;y<h-.6;y+=1.43)k.box(0xe3edf1,x,y,z,w+.04,.1,w+.04)
  for(let y=2.2;y<h-.6;y+=1.43)k.box(0x6a90aa,x,y,z,w+.02,.5,w*.7)
  k.box(0x385768,x,h+.3,z,w*.6,.6,w*.6)
 }
 // Vaulted station shed over the arrival platform.
 const x0=cityStop-14,x1=cityStop+12,cx=(x0+x1)/2
 k.box(stone,cx,.45,2.9,x1-x0,.9,2.6);k.box(0xffd36a,cx,.91,1.75,x1-x0,.02,.14)
 k.box(stone,cx,.45,-2.9,x1-x0,.9,2.6)
 const vault=new T.CylinderGeometry(6,6,x1-x0,24,1,true,-PI/2,PI);vault.rotateZ(PI/2)
 const shed=new T.Mesh(vault,new T.MeshStandardMaterial({color:0xbfe3ee,roughness:.15,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}))
 shed.position.set(cx,1.6,0);shed.scale.set(1,.75,1);root.add(shed)
 for(let x=x0;x<=x1;x+=3.25){const arc=new T.TorusGeometry(6,.1,4,24,PI);arc.rotateY(PI/2);k.geo(arc,trim,x,1.6,0,1,.75,1)}
 for(const s of [-1,1])k.box(trim,cx,1.6,s*6,x1-x0,.16,.16)
 signBoard(root,'미래도시 중앙역',cityStop,3.2,1.6,4,0,'#20405a','#fff4d7')
 for(let x=x0+2;x<x1;x+=6)k.box(wood,x,1.35,3.6,1.6,.08,.45)
}

export function cityJourney(){
 const scene=new T.Scene()
 scene.background=new T.Color(0xbfe8f2);scene.fog=new T.Fog(0xbfe8f2,70,190)
 const sky=new T.HemisphereLight(0xfff7e7,0xa8c6d8,2.1),sun=new T.DirectionalLight(0xffead5,2.3)
 sun.position.set(-20,40,30);scene.add(sky,sun)
 const k=kit()
 const mill=countryIsland(k,scene),seaTime=seaCrossing(k,scene);city(k,scene)
 track(k,-30,journeyLength+20);catenary(k,-28,journeyLength+14)
 scene.add(k.mesh('journey-world'))
 const hub=windmill(mill)
 // Gulls glide in loose circles over the sea.
 const gulls=Array.from({length:6},(_,i)=>{const g=kit();for(const s of [-1,1])g.box(0xfaf7ef,s*.35,0,0,.7,.04,.18,0,0,s*.35);g.ball(0xfaf7ef,0,0,0,.12,.1,.22,6);const m=g.mesh('journey-gull');scene.add(m);return m})
 const train=cityTrain(3,1);train.position.y=railTop;scene.add(train)
 // The traveller sits by the panorama window of the middle car.
 const seat=train.userData.seat as T.Group
 let rider:T.Object3D|undefined
 const camera=new T.PerspectiveCamera(46,1,.1,420)
 const look=new T.Vector3()
 function at(u:number){
  // Gentle acceleration from the platform, cruise, then braking into the stop.
  const a=.2,v=1/(1-a)
  const e=u<a?v*u*u/(2*a):u>1-a?1-v*(1-u)**2/(2*a):v*(a/2+u-a)
  return country+(cityStop-country)*e
 }
 return {scene,camera,train,seat,
  // Seat the traveller by the window (or take them off with undefined).
  ride(who?:T.Object3D){
   if(who===rider)return
   if(rider&&rider.parent===seat)seat.remove(rider)
   rider=who
   if(who){seat.add(who);who.position.set(0,.17,-.08);who.scale.setScalar(.5)}
  },
  // u: 0..1 through the trip. Returns the caption for this shot.
  frame(u:number,inbound:boolean,t:number,aspect:number){
   u=min(1,max(0,u))
   const x=inbound?country+cityStop-at(u):at(u)
   train.position.x=x;train.rotation.y=inbound?PI:0
   // Facing the glass, turned a little toward where the train is heading.
   if(rider)rider.rotation.y=.45
   hub.rotation.z=t*1.2
   seaTime.value=t
   gulls.forEach((g,i)=>{const a=t*.4+i*1.05;g.position.set(134+cos(a)*(10+i*2),5+i*.6+sin(t*1.3+i)*.4,sin(a)*(8+i));g.rotation.y=-a;g.rotation.z=sin(t*3+i)*.25})
   // Four shots chosen by where the train is: platform, fields, sea viaduct, station.
   const stage=x<country+30?0:x<coastA?1:x<coastB?2:3
   let caption=''
   if(stage===0){
    camera.position.set(country-9,1.7,4.6);look.set(x+3,1.4,0)
    caption=inbound?'꾸익역 도착':'꾸익역 출발'
   }else if(stage===3){
    camera.position.set(cityStop+11,2,4.4);look.set(x-2,1.4,0)
    caption=inbound?'미래도시 중앙역 출발':'미래도시 도착'
   }else if(stage===1){
    // Look in through the panorama window: the traveller gazing out, the
    // seats behind them, and the fields sliding past in the reflection.
    const d=inbound?-1:1,car=x-d*(carLength+carGap)
    camera.position.set(car+d*3.4,2.3,7.2);look.set(car-d*.4,railTop+1.45,0)
    caption='꾸익섬 들판'
   }else{
    const d=inbound?-1:1
    camera.position.set(x+d*16,8.5,24);look.set(x,0,0)
    caption='바다 위 철길'
   }
   camera.lookAt(look)
   camera.aspect=aspect;camera.updateProjectionMatrix()
   return caption
  }
 }
}
