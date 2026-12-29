import * as T from 'three'
import {kit,signBoard} from './city-kit.ts'
import {ship} from '../world/cruise/route.ts'
import {furrowAge} from '../world/cruise/track.ts'
import {boardingGate,liner} from './cruise/liner.ts'
import {wake} from './cruise/wake.ts'
import {parkPeople as size} from './park-scale.ts'
import {lightsUp} from './nightfall.ts'

// 꾸버랜드항: the liner from 언덕항구 comes alongside at the end of the park's
// pier. She is as big for the park's people as she is on 꾸익섬. A gangway
// leads down from her promenade to a landing, and a ramp on to the pier.
export const crossingSeconds=7.4,seaTime=4.2
const water=-.6,line=27.2,floor=1.5,edge=23.5,slope=21.3,foot=17.9,run=36
const keel=water-.2*size,side=line-boardingGate.half*size,rim=keel+boardingGate.rim*size+.03,deckY=keel+boardingGate.deck*size,stand=line-3.4*size
const {PI,sin}=Math
/** Height under a passenger's feet between the deck and the park's paving. */
export function quayHeight(z:number){
 const way=[[foot,.04],[slope,floor],[edge-.35,floor],[side-.05,rim],[side+.12,rim],[side+.32,deckY]] as const
 if(z<=foot)return way[0][1]
 for(let i=1;i<way.length;i++){const [a,y]=way[i-1]!,[b,h]=way[i]!;if(z<b)return y+(h-y)*(z-a)/(b-a)}
 return deckY
}
export function parkHarbour(scene:T.Scene){
 const root=new T.Group(),k=kit(),lamps=kit();root.name='park-station'
 const oak=0xc98a55,plank=0xe3a46b,post=0x7a4e38,cream=0xfff4d7,teal=0x197768
 // Platform and the slope down to the pier.
 k.box(oak,0,floor-.17,(edge+slope)/2,9.6,.22,edge-slope)
 for(let i=0;i<24;i++)k.box(i%3?plank:0xeab27c,-4.6+i*.4,floor-.045,(edge+slope)/2,.37,.05,edge-slope)
 k.box(0xffd36a,0,floor-.012,edge-.2,9.6,.02,.13)
 const long=Math.hypot(slope-foot,floor-.04),tilt=-Math.atan2(floor-.04,slope-foot)
 k.box(plank,0,(floor+.04)/2-.07,(slope+foot)/2,2.9,.12,long,0,tilt)
 for(let i=0;i<8;i++){const z=foot+.25+i*.34;k.box(oak,0,quayHeight(z)-.005,z,2.7,.03,.07,0,tilt)}
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)k.box(post,s*(1.2+i*.82),(floor-1.5)/2,slope+.25,.18,floor+1.3,.18);for(let i=0;i<5;i++)k.box(post,s*(1.2+i*.82),(floor-1.5)/2,edge-.3,.18,floor+1.3,.18);k.cyl(cream,s*4.3,floor+.22,edge-.25,.13,.44,10,.8)
  for(let i=0;i<4;i++){const z=foot+.2+i*.86,y=quayHeight(z);k.box(post,s*1.5,y+.32,z,.1,.74,.1)}
  k.box(cream,s*1.5,(floor+.04)/2+.68,(slope+foot)/2,.09,.09,long,0,tilt)
  // Railing at the back and the ends of the platform; the way in stays clear.
  for(const x of [1.55,2.6,3.65,4.7])k.box(post,s*x,floor+.36,slope+.06,.1,.74,.1)
  k.box(cream,s*3.12,floor+.72,slope+.06,3.3,.09,.1);k.box(cream,s*3.12,floor+.4,slope+.06,3.2,.06,.06)
  k.box(cream,s*4.74,floor+.72,slope+1.1,.1,.09,2.1);k.box(post,s*4.74,floor+.36,slope+2.1,.1,.74,.1)
  // A bench under a small striped roof on either side.
  k.box(oak,s*3.3,floor+.3,slope+.62,1.5,.08,.42);for(const q of [-.6,.6])k.box(post,s*3.3+q,floor+.14,slope+.62,.08,.28,.36)
  for(const q of [-1,1])k.cyl(cream,s*3.3+q,floor+.95,slope+.34,.05,1.9,8)
  for(let i=0;i<6;i++)k.box(i%2?cream:s>0?0xc75244:teal,s*3.3-1.05+i*.42,floor+1.93,slope+.6,.42,.08,1.2,0,.16)
  k.cyl(post,s*1.72,floor+.85,slope+.2,.045,1.7,8);lamps.ball(0xfff1c2,s*1.72,floor+1.78,slope+.2,.15,.17,.15,10)
 }
 // The name board hangs over the way in; it steps aside once the visitor is through.
 const sign=new T.Group(),b=kit();root.add(sign)
 for(const s of [-1,1])b.cyl(post,s*1.05,floor+1.2,slope+.12,.06,2.4,8)
 b.box(teal,0,floor+2.32,slope+.12,2.9,.7,.12);sign.add(b.mesh('park-station-sign'))
 for(const [z,ry] of [[.19,0],[.05,PI]] as const)signBoard(sign,'꾸버랜드항',0,floor+2.32,slope+z,2.5,ry)
 root.add(k.mesh('park-station-deck'),lamps.mesh('park-station-lamps',lightsUp(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffc46b,emissiveIntensity:0}),{emissive:[.15,1.6]})))
 const boat=liner('park-liner'),deck=new T.Group(),sea=new T.Group(),bridge=new T.Group(),gate=boardingGate.z*size
 deck.name='park-ship-deck';deck.position.set(3.4,boardingGate.deck,boardingGate.z);deck.scale.setScalar(1/size);deck.rotation.y=-PI/2;boat.add(deck)
 boat.scale.setScalar(size);sea.scale.setScalar(size);sea.position.set(0,keel-ship.sea*size,line);root.add(boat,sea,bridge);scene.add(root)
 // The gangway hangs from the landing and is let down once she lies still.
 const plankway=kit(),reach=side+.05-(edge-.35),long2=Math.hypot(reach,rim-floor),lean=-Math.atan2(rim-floor,reach)
 bridge.position.set(0,floor,edge-.35);plankway.box(oak,0,-.05,long2/2,.86,.07,long2)
 for(let i=0;i<8;i++)plankway.box(plank,0,-.005,(i+.5)*long2/8,.76,.03,.06)
 for(const s of [-1,1]){for(const z of [.12,long2-.12])plankway.box(cream,s*.42,.26,z,.05,.56,.05);plankway.box(post,s*.42,.53,long2/2,.06,.05,long2-.1)}
 bridge.add(plankway.mesh('park-gangway'))
 let trip=0,out=false
 const offset=(u:number)=>{const a=Math.max(0,Math.min(1,out?u:1-u));return (out?1:-1)*run*a*a-gate}
 const foam=wake(sea,(_,row)=>{const age=furrowAge(row),u=trip-age/seaTime,a=out?u:1-u;return {x:offset(u)/size-ship.length/2+9,z:0,sideX:0,sideZ:-1,speed:u<0&&out||u>1?0:14*Math.min(1,a*1.6),age}})
 return {deck,sign,
  /** u runs 0 to 1 over the trip: coming alongside, or casting off. */
  tick(t:number,u:number,leaving:boolean){
   trip=u;out=leaving
   const a=leaving?u:1-u,speed=2*a,x=offset(u)
   boat.position.set(x,keel+.02*sin(t*.8)*Math.min(1,a*8),line);boat.rotation.set(0,PI/2,.012*sin(t*.85)*Math.min(1,a*8))
   foam({x:x/size,z:0,yaw:PI/2,speed:14*Math.min(1,a*1.6)},t)
   bridge.rotation.x=lean-1.15*T.MathUtils.smoothstep(a,0,.14)
   return {speed,yaw:0}
  }}
}
