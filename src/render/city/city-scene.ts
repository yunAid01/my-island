import {islandNow} from '../../island-time.ts'
import * as T from 'three'
import {cityRail} from '../../world/city/city-district.ts'
import {railMotion} from '../../world/city/city.ts'
import {CityPlay} from '../../world/city/city-play.ts'
import {CityFlight} from '../../world/city/city-flight.ts'
import {cityRides,rideSpec,type RideId} from '../../world/city/city-rides.ts'
import {CityTrafficFlow,cityFleet,type Obstacle,type VehicleState} from '../../world/city/city-traffic.ts'
import {cityWalkers,walkerAt} from '../../world/city/city-walkers.ts'
import {cityDistrict} from './city-district.ts'
import {cityFleetView} from './city-vehicles.ts'
import {cityFlightView} from './city-flight.ts'
import {cityJobView} from './city-job-view.ts'
import {cityJourney} from './city-journey.ts'
import {cityMetro} from './city-metro.ts'
import {cityPlayView} from './city-play.ts'
import {cityResidents} from './city-residents.ts'
import {cityWalkersView} from './city-walkers.ts'
import {friend} from '../people/friends.ts'
import {guestStyle} from '../people/guest-style.ts'
import {outdoorWeather} from '../sky/outdoor-weather.ts'
import {keyLight,nightGlow,nightGrade} from '../sky/nightfall.ts'
import {sceneryPass} from '../draw/scenery-pass.ts'
import {shadowBeat} from '../draw/shadow-beat.ts'
import {cityPeerVisitors} from '../social/city-peer-visitors.ts'
import {travelPetFollowers} from '../travel/travel-pet-follow.ts'

// How a driver sits in each vehicle: how high, how far forward, how small.
export const seats:Record<RideId,readonly [y:number,forward:number,size:number]>={
 mint:[.42,-.05,.5],suv:[.6,-.1,.56],sports:[.5,-.3,.56],moto:[.52,-.28,.72],police:[.42,0,.5],fire:[1,2,.56],ambulance:[.62,1.1,.54],tank:[.55,-.2,.6]
}
export function cityScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,260)
 // Sky dome, haze and sea come with the district (city-sky.ts).
 const sky=new T.HemisphereLight(),sun=new T.DirectionalLight()
 // One shadow map walks along with the visitor; quality settings turn it off.
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.05;sun.shadow.bias=-.0006;sun.shadow.autoUpdate=false
 Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:130});sun.shadow.camera.updateProjectionMatrix()
 scene.add(sky,sun,sun.target)
 const beat=shadowBeat(),pack=sceneryPass(scene,()=>{
  if(!sun.shadow.needsUpdate)return
  sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);return sun.shadow.getFrustum()
 })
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
 const glow=nightGlow(scene),grade=nightGrade(islandNow()),key=new T.Vector3()
 function setTime(epochMs:number){
  nightGrade(epochMs,grade)
  sky.color.copy(grade.sky);sky.groundColor.copy(grade.ground);sky.intensity=1.5*grade.skyI
  sun.color.copy(grade.sun);sun.intensity=3*grade.sunI;keyLight(grade,key).multiplyScalar(60);sun.position.copy(sun.target.position).add(key)
  district.night(grade);glow(grade.night)
 }
 setTime(islandNow())
 let minute=0,live:VehicleState[]=[]
 // Shadows step with the visitor in whole texels, so still edges never crawl.
 const weather=outdoorWeather(scene)
 function draw(renderer:T.WebGLRenderer,x:number,z:number){
  weather(x,z)
  const step=64/sun.shadow.mapSize.x*4;sun.target.position.set(Math.round(x/step)*step,0,Math.round((z-3)/step)*step);sun.position.copy(sun.target.position).add(key)
  if(beat(performance.now(),sun.target.position))sun.shadow.needsUpdate=true
  pack(camera,()=>renderer.render(scene,camera))
 }
 return {setTime,scene,camera,draw,person,actors,residents,journey,followers,play,playView,jobView,flight,flightView,visitors:cityPeerVisitors(person),
  // Streets, trains and traffic; drivers stop for everyone and everything in their lane.
  street(clock:number,dt:number,people:readonly Obstacle[]){
   district.tick(clock);if((minute+=dt)>1){minute=0;setTime(islandNow())}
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
