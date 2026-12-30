import {outdoorWeather} from '../sky/outdoor-weather.ts'
import * as T from 'three'
import {parkNight} from '../park/park-night.ts'
import {starRun} from '../monsters/star-run.ts'
import {emptySign} from '../../world/park/park-footprints.ts'
import {parkPads,type RideKind} from '../../world/park/theme-park.ts'
import {gardenDistrict} from '../park/park-garden-district.ts'
import {parkFrontier} from '../park/park-frontier.ts'
import {guestStyle} from '../people/guest-style.ts'
import {parkIsland} from '../park/park-island.ts'
import {emptyRideGarden} from '../park/park-empty-plot.ts'
import {coasterSight,parkSightCamera} from '../park/park-sight-camera.ts'
import {parkRide} from '../park/park-rides.ts'
import {contactShade} from '../sky/daylight.ts'
import {friend} from '../people/friends.ts'
import {parkPeople,shrinkParkPeople,fitParkProps} from '../park/park-scale.ts'
import {parkTickets} from '../park/park-tickets.ts'
import {parkZoo} from '../park/park-zoo.ts'
import {rinkScale,rinkTerrace} from '../park/park-rink-terrace.ts'
import {parkFlowers} from '../park/park-flowers.ts'
import {bumper} from '../vehicles/bumper.ts'
import {parkHarbour} from '../park/park-harbour.ts'
import {fairground} from '../park/park-festival.ts'
import {rideAttendants} from '../people/park-attendants.ts'
import {hauntedExterior} from '../park/park-haunted.ts'
import {scenicRail} from '../park/park-rail.ts'
import {batch,box,group,shape} from '../pets/toys.ts'
import {parkPetPlay} from '../park/park-pet-play.ts'
import {travelPetFollowers} from '../travel/travel-pet-follow.ts'

function site(parent:T.Scene,x:number,z:number){
 const ground=group(parent,x,.01,z)
 const rim=shape(ground,new T.RingGeometry(4.35,4.58,56),0xfff0c9,0,.025,0)
 rim.rotation.x=-Math.PI/2
 for(let i=0;i<28;i++){
  const a=i*Math.PI/14
  box(ground,i%2?0xc75244:0x107766,Math.sin(a)*4.46,.04,Math.cos(a)*4.46,.67,.05,.175).rotation.y=a
 }
 const sign=group(ground,0,0,0)
 for(const d of [-1,1]){
  box(sign,0x794538,d*.64,.64,0,.142,1.32,.142)
  box(sign,0xffd465,d*.64,1.53,0,.175,.21,.175)
 }
 box(sign,0x197768,emptySign.x,.98,emptySign.z,emptySign.w,1.04,emptySign.d)
 for(const d of [0,1])box(sign,0xfff5c6,0,1,.225,d?.15:.64,d?.64:.15,.076)
 batch(sign)
 emptyRideGarden(sign,x<0?0:2)
 const cache=new Map<RideKind,ReturnType<typeof parkRide>>()
 let current:ReturnType<typeof parkRide>|undefined
 function set(kind:RideKind|null){
  if(current)current.root.visible=false
  sign.visible=!kind
  current=undefined
  if(kind){
   if(!cache.has(kind))cache.set(kind,parkRide(ground,kind))
   current=cache.get(kind)!
   current.root.visible=true
  }
 }
 return {set,ride:()=>current,tick:(t:number,building?:number,aboard?:number)=>current?.tick(t,building,aboard)}
}

export function parkScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,185)
 scene.background=new T.Color(0x9ee5ed)
 const sky=new T.HemisphereLight(0xfff8e8,0xffdaa3,1.74)
 const sun=new T.DirectionalLight(0xfff1d6,2.09)
 sun.position.set(-17,34,14)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,far:85})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.026
 scene.add(sky,sun)
 const island=parkIsland(scene),ferry=parkHarbour(scene),fair=fairground(scene)
 gardenDistrict(scene)
 hauntedExterior(scene)
 const railway=scenicRail(scene)
 const rinkRoot=group(scene,0,.05,-5);rinkRoot.scale.setScalar(rinkScale);rinkTerrace(scene)
 const rink=bumper(rinkRoot)
 const sites=parkPads.map(({x,z})=>site(scene,x,z))
 const actors=new Map<number,ReturnType<typeof friend>>()
 function player(role:number){
  let actor=actors.get(role)
  if(!actor){
   actor=friend(scene,role%2===1)
   if(role===2||role===3)guestStyle(actor.root,role)
   contactShade(actor.root,1.62)()
   actors.set(role,actor)
  }
  return actor
 }
 const coaster=starRun(scene),sight=parkSightCamera(coasterSight(scene))
 const env={scene,camera,railway,coaster,sight,frontier:parkFrontier(scene),island,ferry,fair,rink,sites,player,actors,attendants:rideAttendants(scene),petPlay:parkPetPlay(scene),followers:travelPetFollowers(scene,.83*parkPeople),tickets:parkTickets(scene),zoo:parkZoo(scene),flowers:parkFlowers(scene)}
 shrinkParkPeople(scene);fitParkProps(scene)
 // Day and night on the island's Korean clock (park-night.ts).
 const night=parkNight(scene,sky,sun)
 return {...env,night,weather:outdoorWeather(scene)}
}

export type ParkScene=ReturnType<typeof parkScene>
