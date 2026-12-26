import * as T from 'three'
import {cityRail} from '../world/city-district.ts'
import {railMotion} from '../world/city.ts'
import {CityPlay} from '../world/city-play.ts'
import {CityFlight} from '../world/city-flight.ts'
import {cityRides,rideSpec,type RideId} from '../world/city-rides.ts'
import {CityTrafficFlow,cityFleet,type Obstacle,type VehicleState} from '../world/city-traffic.ts'
import {cityWalkers,walkerAt} from '../world/city-walkers.ts'
import {cityDistrict} from './city-district.ts'
import {cityFleetView} from './city-vehicles.ts'
import {cityFlightView} from './city-flight.ts'
import {cityJobView} from './city-job-view.ts'
import {cityJourney} from './city-journey.ts'
import {cityMetro} from './city-metro.ts'
import {cityPlayView} from './city-play.ts'
import {cityResidents} from './city-residents.ts'
import {cityWalkersView} from './city-walkers.ts'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {keyLight,nightGlow,nightGrade} from './nightfall.ts'
import {cityPeerVisitors} from './social/city-peer-visitors.ts'
import {travelPetFollowers} from './travel-pet-follow.ts'

// How a driver sits in each vehicle: how high, how far forward, how small.
export const seats:Record<RideId,readonly [y:number,forward:number,size:number]>={
 mint:[.42,-.05,.5],suv:[.6,-.1,.56],sports:[.5,-.3,.56],moto:[.52,-.28,.72],police:[.42,0,.5],fire:[1,2,.56],ambulance:[.62,1.1,.54],tank:[.55,-.2,.6]
}
export function cityScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,260)
 // Sky dome, haze and sea come with the district (city-sky.ts).
 const sky=new T.HemisphereLight(0xfff7e7,0xb6c9de,2.05),sun=new T.DirectionalLight(0xffead5,2.2)
 sun.position.set(-15,30,18);scene.add(sky,sun)
 // The district (streets, buildings, garden, promenade and station viaduct)
 // is built in city-district.ts from the same footprints the rules use.
 const district=cityDistrict(scene),walkers=cityWalkersView(scene),flow=new CityTrafficFlow()
 const metro=cityMetro(),rail=metro.root;rail.position.set(0,3.42,cityRail.z);scene.add(rail)
 const fleet=cityFleetView(scene,cityRides.map(r=>r.kind))
 const actors=new Map<number,ReturnType<typeof friend>>()
 const person=(role:number)=>{
  if(!actors.has(role)){const actor=friend(scene,role%2===1);if(role===2||role===3)guestStyle(actor.root,role);actors.set(role,actor)}
  return actors.get(role)!
 }
 const residents=cityResidents(scene),journey=cityJourney(),followers=travelPetFollowers(scene,.85)
 const play=new CityPlay(),playView=cityPlayView(scene,play),jobView=cityJobView(scene,play),flight=new CityFlight(),flightView=cityFlightView(scene,flight)
 // Day and night on the island's Korean clock: sky, sea, light, lamps, signs.
 const glow=nightGlow(scene),grade=nightGrade(Date.now()),key=new T.Vector3()
 function setTime(epochMs:number){
  nightGrade(epochMs,grade)
  sky.color.copy(grade.sky);sky.groundColor.copy(grade.ground);sky.intensity=2.05*grade.skyI
  sun.color.copy(grade.sun);sun.intensity=2.2*grade.sunI;sun.position.copy(keyLight(grade,key)).multiplyScalar(40)
  district.night(grade);glow(grade.night)
 }
 setTime(Date.now())
 let minute=0,live:VehicleState[]=[]
 return {setTime,scene,camera,person,actors,residents,journey,followers,play,playView,jobView,flight,flightView,visitors:cityPeerVisitors(person),
  // Streets, trains and traffic; drivers stop for everyone and everything in their lane.
  street(clock:number,dt:number,people:readonly Obstacle[]){
   district.tick(clock);if((minute+=dt)>1){minute=0;setTime(Date.now())}
   const train=railMotion(clock);rail.position.x=train.x;metro.tick(dt,train.doorsOpen)
   live=flow.step(clock,dt,people);walkers.tick(clock)
  },
  // What the visitor's car must not touch: traffic and people out walking.
  around:(clock:number)=>[
   ...live.flatMap((v,i)=>v.visible?[-1,0,1].map(k=>{const {length,width}=cityFleet[i]!,f=k*(length-width)/2;return {x:v.x+Math.sin(v.yaw)*f,z:v.z+Math.cos(v.yaw)*f,r:width/2}}):[]),
   ...cityWalkers.map((_,i)=>({...walkerAt(clock,i),r:.45}))
  ],
  drawFleet(clock:number){
   fleet.tick(clock,live,play.cars.map(c=>({...c,y:c.y+.05,active:true,visible:true,siren:play.sirens.has(c.id),see:play.riding===c.id&&rideSpec(c.id).id!=='tank'})))
  }}
}
