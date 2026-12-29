import * as T from 'three'
import {kit,signBoard} from './city-kit.ts'
import {carGap,carLength,cityTrain} from './city-train.ts'
import {track} from './journey-country.ts'
import {lightsUp} from './nightfall.ts'

// 꾸버랜드역: the train from 꾸익섬 runs along a causeway at the end of the
// park's pier. The platform is level with the train floor and slopes down to
// the pier, so nobody climbs or floats on the way in.
export const crossingSeconds=6.1,seaTime=3.6
const line=24.42,floor=.86,edge=23.5,slope=20.7,foot=17.9,run=62
const {PI,sin}=Math
/** Height under a passenger's feet between the train and the park's paving. */
export function quayHeight(z:number){
 if(z>=slope)return floor
 return z<=foot?.04:.04+(floor-.04)*(z-foot)/(slope-foot)
}
export function parkTrain(scene:T.Scene){
 const root=new T.Group(),k=kit(),lamps=kit();root.name='park-station'
 const oak=0xc98a55,plank=0xe3a46b,post=0x7a4e38,cream=0xfff4d7,teal=0x197768
 // The causeway: a low stone bank with the rails on top.
 const rails=kit();track(rails,-150,150);const bed=rails.mesh('park-station-rails');bed.position.set(0,-.4,line);root.add(bed)
 k.box(0xb9b2a4,0,-.95,line,300,1.1,4.4);for(let x=-148;x<150;x+=4)k.ball(0xa8a294,x+sin(x)*.7,-.55,line+(x%8?2.2:-2.2),1.1,.42,.6,7)
 // Platform and the slope down to the pier.
 k.box(oak,0,floor-.17,(edge+slope)/2,9.6,.22,edge-slope)
 for(let i=0;i<24;i++)k.box(i%3?plank:0xeab27c,-4.6+i*.4,floor-.045,(edge+slope)/2,.37,.05,edge-slope)
 k.box(0xffd36a,0,floor-.012,edge-.2,9.6,.02,.13)
 const long=Math.hypot(slope-foot,floor-.04),tilt=-Math.atan2(floor-.04,slope-foot)
 k.box(plank,0,(floor+.04)/2-.07,(slope+foot)/2,2.9,.12,long,0,tilt)
 for(let i=0;i<8;i++){const z=foot+.25+i*.34;k.box(oak,0,quayHeight(z)-.005,z,2.7,.03,.07,0,tilt)}
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)k.box(post,s*(1.2+i*.82),(floor-.2-1.3)/2,slope+.25,.18,floor+1.1,.18)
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
 for(const [z,ry] of [[.19,0],[.05,PI]] as const)signBoard(sign,'꾸버랜드역',0,floor+2.32,slope+z,2.5,ry)
 root.add(k.mesh('park-station-deck'),lamps.mesh('park-station-lamps',lightsUp(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffc46b,emissiveIntensity:0}),{emissive:[.15,1.6]})))
 // The same three cars that crossed the sea; the open one stops at the slope.
 const train=cityTrain(3,1,'꾸버랜드'),step=carLength+carGap,deck=new T.Group();train.name='park-train'
 const glow=kit();for(let c=0;c<3;c++)for(const s of [-1,1])for(let i=-1;i<=1;i++)if(!((c===0||c===2)&&i===1||c===1&&s>0))glow.box(0xffd592,-c*step+i*carLength*.15,1.72,s*.858,.7,.5,.004)
 glow.box(0xffe2a8,-step,1.8,-.75,carLength-.5,.5,.01)
 train.add(glow.mesh('park-train-glow',lightsUp(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false}),{opacity:[0,.9]})))
 deck.name='park-train-deck';deck.position.set(-step+.35,floor-.02,.1);train.add(deck);root.add(train);scene.add(root)
 const berth=step-.35
 return {deck,sign,
  /** u runs 0 to 1 over the trip: pulling in, or pulling out when leaving. */
  tick(t:number,u:number,leaving:boolean){
   const a=leaving?u:1-u,speed=2*a
   train.position.set(berth+(leaving?1:-1)*run*a*a,.02+.008*sin(t*17)*Math.min(1,speed),line)
   return {speed,yaw:0}
  }}
}
