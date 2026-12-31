import * as T from 'three'
import {islandNow} from '../../island-time.ts'
import {treadmill} from '../../world/travel/island-ride.ts'
import {hillBerth,parkBerth,seaLevel,ship} from '../../world/cruise/route.ts'
import {furrowAge} from '../../world/cruise/track.ts'
import {homeSailed,homeSpeed,sailSpeed,sailed,seaShot,shotStart,type SeaShot} from '../../world/cruise/voyage.ts'
import {hillPort} from '../../world/shops/port-names.ts'
import {kit} from '../city/city-kit.ts'
import {citySky} from '../city/city-sky.ts'
import {keyLight,nightGlow,nightGrade} from '../sky/nightfall.ts'
import {openSea} from '../island-ride/open-sea.ts'
import {isletPeriod,islets} from '../island-ride/sea-line.ts'
import {homeCoast} from './coast.ts'
import {windowGlow} from '../parts/window-glow.ts'
import {crossingWalk} from './crossing-walk.ts'
import {liner} from './liner.ts'
import {wake} from './wake.ts'

// The crossing itself: out of the berth at 언덕항구, past the harbour light and
// over an endless sea, under the island's own hour. She heads along +x; the
// passenger and their pets stand at the rail of the stern terrace.
const {sin,cos,PI}=Math,size=1/.57
const captions:Record<SeaShot,string>={quay:hillPort,deck:'갑판에서 바다 구경',bow:'파도를 가르는 중',side:'푸른 바다 위',wake:'점점 멀어지는 꾸익섬'}
export function voyage(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,520),look=new T.Vector3(),eye=new T.Vector3()
 const sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),dome=citySky(scene);scene.add(sky,sun)
 ;(scene.fog as T.Fog).near=110;(scene.fog as T.Fog).far=300
 const sea=openSea(scene,seaLevel,-900,1e6),coast=homeCoast(scene,parkBerth,hillBerth)
 const near=islets(),far=near.clone();for(const m of [near,far])m.position.y=seaLevel+3.2;scene.add(near,far)
 const gulls=Array.from({length:7},(_,i)=>{const g=kit();for(const s of [-1,1])g.box(0xfaf7ef,s*.35,0,0,.7,.04,.18,0,0,s*.35);g.ball(0xfaf7ef,0,0,0,.12,.1,.22,6);const m=g.mesh('sea-gull');scene.add(m);return {m,i}})
 const boat=liner('park-liner'),seat=new T.Group();seat.position.set(2.3,ship.deck-.28,-11);seat.scale.setScalar(size);seat.rotation.y=PI/2;boat.add(seat);scene.add(boat)
 const walk=crossingWalk(seat,size)
 let seconds=0,home=false,strode=0
 // Coming home she heads for the pier from the open side, bow to the hill.
 const at=(s:number)=>home?-homeSailed(s):sailed(s),speed=(s:number)=>home?homeSpeed(s):sailSpeed(s)
 const water=wake(scene,(_,row)=>{const age=furrowAge(row),s=seconds-age;return {x:at(s)-(home?-1:1)*(ship.length/2-9),z:0,sideX:0,sideZ:home?1:-1,speed:speed(s),age}})
 const heaven=scene.getObjectByName('city-sky')!,glow=nightGlow(scene),grade=nightGrade(islandNow()),key=new T.Vector3()
 let minute=-1e9
 function hour(t:number){
  if(Math.abs(t-minute)<20)return
  minute=t;nightGrade(islandNow(),grade);dome.set(grade);sea.set(grade);glow(grade.night);windowGlow(grade.night)
  sky.color.copy(grade.sky);sky.groundColor.copy(grade.ground);sky.intensity=2.1*grade.skyI
  sun.color.copy(grade.sun);sun.intensity=2.6*grade.sunI;sun.position.copy(keyLight(grade,key)).multiplyScalar(50)
 }
 // The free side of the ship is toward -z; the pier lies on the other.
 function shoot(shot:SeaShot,x:number,s:number,tall:number,f:number){
  const back=x-11*f,y=ship.deck+ship.sea
  if(shot==='quay'){eye.set(x+31+s*.8,7.5+s*.3,-27*tall);look.set(x+1,4.6,2)}
  else if(shot==='deck'){eye.set(back+(4.6-s*.25)*f,y+2.1,-7.6*tall**.5);look.set(back-.3*f,y+1,-1.6)}
  else if(shot==='bow'){eye.set(x+34-s*1.1,3.1+s*.2,-15*tall);look.set(x+6,2.8,0)}
  else if(shot==='side'){eye.set(x+6-s*1.5,13-s*.5,-42*tall);look.set(x,3.4,0)}
  else{eye.set(x-44+s*.9,15-s*.6,-13);look.set(x+14,2.4,0)}
 }
 return {scene,camera,seat,
  /** Metres walked on deck in the last frame. */
  strode:()=>strode,
  /** time: seconds on the way. Returns the caption for this moment. */
  frame(time:number,back:boolean,t:number,aspect:number,push={x:0,z:0},dt=0){
   seconds=time;home=back
   const x=at(time),v=speed(time),shot=seaShot(time,back),tall=aspect<1?1.45:1
   hour(t);dome.tick(t);sea.tick(t,x);coast.tick(t,x)
   boat.position.set(x,ship.sea+.1*sin(t*.7),0);boat.rotation.set(-.004*v/15+.006*sin(t*.62),back?-PI/2:PI/2,.013*sin(t*.85),'YXZ')
   water({x,z:0,yaw:back?-PI/2:PI/2,speed:v},t)
   seat.position.x=back?-2.3:2.3;seat.rotation.y=back?-PI/2:PI/2
   // Pets stand on the same planks as their friend.
   for(const c of seat.children)c.position.y=.17
   const moved=walk.push(push.x,push.z,Math.min(.05,dt),back)
   near.position.x=70+treadmill(x,0,isletPeriod*2,isletPeriod+230);far.position.x=70+isletPeriod+treadmill(x,0,isletPeriod*2,isletPeriod*2+230);near.position.z=far.position.z=-46
   near.visible=!back;far.visible=!back
   gulls.forEach(({m,i})=>{const a=t*.35+i*.9;m.position.set(x-6+cos(a)*(13+i*2),11+i*.8+sin(t*1.3+i)*.5,-6+sin(a)*(11+i));m.rotation.set(0,-a,sin(t*4+i)*.3)})
   shoot(shot,x,back?shot==='quay'?time-3.4:time:time-shotStart(time),tall,back?-1:1)
   walk.frame(boat,eye,look,aspect<1)
   camera.position.copy(eye);heaven.position.copy(eye);camera.lookAt(look);strode=moved;camera.aspect=aspect;camera.fov=aspect<1?58:44;camera.updateProjectionMatrix()
   if(walk.on())return '갑판 산책 중'
   return shot==='quay'?hillPort+(back?' 도착':' 출발'):captions[shot]
  },
  /** The ship and the harbour are shared with the island, so they stay. */
  dispose(){boat.removeFromParent();coast.release();scene.traverse(o=>{const m=o as T.Mesh;if(!m.isMesh||m.name==='ship-foam')return;m.geometry.dispose();for(const q of [m.material].flat())q.dispose()})}
 }
}
