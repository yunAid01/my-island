import * as T from 'three'
import {highlandLevel as y,highlandOutside} from '../../world/homestead/highland.ts'
import {ring} from '../../world/homestead/harbour-walks.ts'
import {rolled} from '../../world/land/chance.ts'
import {cupRound,groundBenches,groundGate,groundLamps,groundWays,seaRound,sportsReserved,stand,stands,taps} from '../../world/sports/ground-plan.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {lamps} from '../grand-station/kit.ts'
import {arch} from '../highland/park/structures.ts'
import {finishBake} from '../highland/park/materials.ts'
import {brickLane,laneSlabs} from '../highland/park/paving.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {batch,group} from '../pets/toys.ts'
import {wallSign} from '../shops/shop-room.ts'

const oak=0xb67c4c,dark=0x8a5c3c,cream=0xfff3d8,iron=0x4c5a66,green=0x779e72,gold=0xf0bb45,pale=0xe6dcc8,grey=0xcbbfae,kerb=0xf0dfba
const {PI}=Math
function paving(k:Joiner){
 for(const {line,half,across} of groundWays)laneSlabs(k,y+.004,line,{...brickLane,half,across,kerb})
 // The rounds lie a hair higher, so every way ends cleanly at their rim.
 for(const [o,bands,eye] of [[cupRound,2,1.25],[seaRound,1,.9]] as const){
  const wide=(o.r-.16-eye)/bands
  k.pole(brickLane.joint,o.x,y+.008,o.z,o.r-.05,.09);k.pole(kerb,o.x,y+.034,o.z,eye,.09)
  for(let b=0;b<bands;b++)laneSlabs(k,y+.022,ring(o,eye+(b+.5)*wide),{...brickLane,half:wide/2-.08,across:bands===2?3:4,kerb})
 }
 k.within(seaRound.x,y+.083,seaRound.z,{},()=>{for(let i=0;i<4;i++)k.box(i%2?gold:0x2f8f86,0,0,0,i%2?.8:1.5,.02,.14,{ry:i*PI/4})})
}
const turned=(k:Joiner,c:number,x:number,h:number,z:number,rows:readonly (readonly [number,number])[])=>{
 const s=new T.LatheGeometry(rows.map(([r,v])=>new T.Vector2(r,v)),26);k.put(s,c,x,h,z);s.dispose()}
// The winner's cup on its stone, with a ball of each game round the foot.
function cup(k:Joiner,stone:Joiner){
 const {x,z}=cupRound
 for(const [r,h,at] of [[1.15,.3,.15],[.86,.3,.45],[.6,.5,.85]] as const)stone.pole(r>1?grey:pale,x,y+at,z,r,h)
 k.within(x,y,z,{},()=>{
  k.pole(dark,0,1.14,0,.44,.1);turned(k,gold,0,1.19,0,[[0,0],[.36,0],[.36,.07],[.13,.17],[.1,.42],[.17,.52],[.42,.72],[.57,1.06],[.62,1.5],[.66,1.54],[.6,1.56],[.54,1.5],[.4,.9],[0,.8]])
  for(const s of [-1,1])k.tube(gold,.05,[[s*.58,2.56,0],[s*.9,2.6,0],[s*.98,2.3,0],[s*.78,2.03,0],[s*.46,1.98,0]],8)
  for(const s of [0,PI])k.within(0,2.36,0,{ry:s},()=>{for(let i=0;i<5;i++)k.box(cream,Math.sin(i*PI*.4)*.09,Math.cos(i*PI*.4)*.09,.6,.075,.2,.05,{rz:-i*PI*.4},.02)})
  for(const [i,c,r] of [[0,0xd8e65a,.17],[1,0xe07a3a,.24],[2,cream,.22]] as const){const a=i*PI*2/3+PI/2;k.ball(c,Math.cos(a)*.84,.6+r,Math.sin(a)*.84,r,r,r)}
 })
}
function bench(k:Joiner,[x,z,ry]:readonly [number,number,number]){
 // The boards end at .42 m, the height a resting friend sits at.
 k.within(x,y,z,{ry},()=>{
  for(const u of [-.78,.78]){k.box(green,u,.17,.05,.17,.36,.5,undefined,.025);k.box(green,u+Math.sign(u)*.07,.62,-.3,.08,.72,.08,{rx:-.12})}
  for(const v of [-.15,.07,.29])k.box(oak,0,.37,v,2,.09,.2,undefined,.02)
  for(const h of [.68,.88])k.box(oak,0,h,-.27-(h-.68)*.12,2,.15,.07,{rx:-.12},.02)
 })
}
function steps(k:Joiner,{x,z,yaw}:{x:number,z:number,yaw:number}){
 const {half,step,rows}=stand,cushion=[0xe88b6a,0x8fc9b8,0xf3cf72]
 k.within(x,y,z,{ry:yaw},()=>{
  rows.forEach((v,i)=>{
   const top=.42+i*step
   for(const e of [-.2,.02,.24])k.box(oak,0,top-.045,v+e-.05,half*2,.09,.2,undefined,.03)
   for(let u=-half+.3;u<=half-.29;u+=(half*2-.6)/4){k.box(green,u,(top-.09)/2,v+.14,.12,top-.07,.12);k.box(green,u,(top-.09)/2,v-.2,.12,top-.07,.12);k.box(green,u,top-.13,v-.03,.1,.09,.46)}
   if(i)k.box(dark,0,.3,v+.21,half*2-.2,.12,.05)
   ;[-3,-1.8,-.6,.6,1.8,3].forEach((u,j)=>k.box(cushion[(j+i)%3]!,u,top+.012,v-.03,.62,.05,.46,undefined,.03))
  })
  // A rail behind the upper row.
  for(let u=-half+.3;u<=half-.29;u+=(half*2-.6)/4)k.box(green,u,.86,rows[1]-.38,.09,1.72,.09)
  for(const h of [1.32,1.66])k.box(oak,0,h,rows[1]-.33,half*2,.13,.06,undefined,.02)
 })
}
function wash(k:Joiner,stone:Joiner){
 const {x,z,half}=taps
 stone.within(x,y,z,{},()=>{
  stone.box(pale,0,.36,0,half*2-.3,.76,.5,undefined,.02);stone.box(grey,0,.79,0,half*2,.12,.76,undefined,.02)
  stone.box(pale,0,1.05,-.2,half*2-.2,.5,.2,undefined,.02);stone.box(grey,0,1.33,-.2,half*2,.09,.3,undefined,.02)
 })
 k.within(x,y,z,{},()=>{
  k.box(0x8fcfd6,0,.853,.1,half*2-.4,.02,.36)
  for(let i=0;i<4;i++){const u=(i-1.5)*.68;k.pole(0xd9b25a,u,1.14,-.02,.032,.2,{rx:PI/2});k.pole(0xd9b25a,u,1.09,.08,.028,.12);k.box(0xd9b25a,u,1.2,-.01,.13,.035,.035)}
  k.box(0xf7a9b5,half-.28,.885,.02,.17,.07,.11,undefined,.03)
 })
}
function lampPosts(k:Joiner,stone:Joiner){
 return groundLamps.map(([x,z]):[number,number,number]=>{
  stone.pole(grey,x,y+.08,z,.17,.2);k.pole(iron,x,y+1.15,z,.05,2.1);k.pole(iron,x,y+2.17,z,.13,.05);k.cone(0x33505e,x,y+2.6,z,.24,.2)
  for(const s of [-1,1])k.pole(iron,x+s*.12,y+2.34,z,.014,.34)
  return [x,y+2.33,z]
 })
}
function flowers(root:T.Group){
 const garden=group(root),roll=rolled(83)
 for(let i=0;i<54;i++){
  const x=62+roll()*98,z=-148+roll()*68,n=2+Math.floor(roll()*3)
  for(let j=0;j<n;j++){
   const u=x+roll()*2.2,v=z+roll()*2.2;if(highlandOutside(u,v)>-1.6||sportsReserved(u,v,.4))continue
   const m=atelierMesh('posy');m.position.set(u,y,v);m.rotation.y=u*3+v;m.scale.multiplyScalar(.7+roll()*.35);garden.add(m)
  }
 }
 batch(garden)
}
/** All that stands on the sports ground besides the courts themselves. */
export function sportsGround(root:T.Group){
 const land=group(root),k=joiner(1301),stone=joiner(1303),leaf=joiner(1307);land.name='sports-ground'
 paving(stone);cup(k,stone);wash(k,stone);arch(k,stone,leaf,y,groundGate)
 for(const b of groundBenches)bench(k,b)
 for(const s of stands)steps(k,s)
 lamps(land,0xffe6ae,lampPosts(k,stone),.14,.5,2.6)
 land.add(k.bake('sports-ground-wood'),finishBake(stone,'sports-ground-stone','stone',1.15),finishBake(leaf,'sports-ground-green','leaf',.95))
 for(const turn of [0,PI]){const board=group(land,groundGate.x,y+2.45,groundGate.z);board.rotation.y=groundGate.yaw+turn;wallSign(board,'꾸익섬 운동장',2.58,.56,0,0,.056,['#fff1cc','#ae7a46','#704527'])}
 flowers(land)
 return land
}
