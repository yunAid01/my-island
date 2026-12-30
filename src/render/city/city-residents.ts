import * as T from 'three'
import {barber,cityStops,type StopId} from '../../world/city/city-district.ts'
import {kit,type Kit} from './city-kit.ts'
import {sweep,v3} from '../draw/sweep.ts'

// Five 미래도시 residents, each built for their job so they read apart by
// silhouette alone: a conductor robot, a vending-cart merchant, a gardener
// on treads, a slim lighthouse keeper and an owl who keeps the archive.
const {sin,cos,PI,atan2,hypot}=Math
const ink=0x26323c,screen=0x1d2833,eye=0x7ff0ff,gold=0xf3c457

function face(k:Kit,y:number,z:number,w:number,smile=true){
 k.box(screen,0,y,z,w,w*.62,.06)
 for(const s of [-1,1])k.box(eye,s*w*.2,y+.03,z+.035,w*.12,w*.16,.02)
 if(smile)k.box(eye,0,y-w*.15,z+.035,w*.24,.035,.02)
}
// One limb from shoulder to mitten: thick where it leaves the body, a soft
// elbow bend, a slim wrist, then a rounded hand, all in a single skin.
const arms=new Map<number,T.BufferGeometry>()
export function armForm(len:number){
 if(!arms.has(len))arms.set(len,sweep(v3([[0,.03,0],[.025,-len*.3,0],[.03,-len*.55,.035],[.02,-len*.8,.05],[.01,-len-.02,.05]]),
  u=>(u<.06?Math.sqrt(u/.06):1)*(u<.72?.082-.045*u:u<.94?.05+.13*(u-.72):.079*Math.sqrt((1-u)/.06)),22,10))
 return arms.get(len)!
}
function arm(k:Kit,side:number,y:number,len:number,swing=0){
 k.geo(armForm(len),0xb8c4cc,side*.37,y,0,side,1,1,0,swing)
}
// Pear-shaped owl: a full belly that narrows into the neck, so head and body
// meet without a ball resting on a ball.
export const owlBody=new T.LatheGeometry([
 [0,-.4],[.2,-.38],[.3,-.28],[.34,-.1],[.32,.08],[.26,.24],[.19,.34],[.12,.4],[0,.42]
].map(([r,y])=>new T.Vector2(r!,y!)),18)
const owlWing=sweep(v3([[0,.2,0],[.03,.05,-.02],[.03,-.12,-.04],[.01,-.24,-.07]]),u=>.11*Math.sin(Math.PI*Math.min(1,u*1.1+.05))**.7+.004,16,10,.45)
const gardenerDome=new T.LatheGeometry([
 [0,-.3],[.3,-.3],[.36,-.18],[.37,0],[.33,.16],[.22,.29],[0,.34]
].map(([r,y])=>new T.Vector2(r!,y!)),18)
function conductor(body:Kit,head:Kit){
 body.cyl(0x2f6f9f,0,.12,0,.42,.16,18)
 body.cyl(0xf4f6f2,0,.55,0,.3,.7,18,.9)
 body.box(0x2f6f9f,0,.66,.27,.32,.32,.04)
 body.box(gold,0,.75,.29,.06,.06,.02)
 arm(body,-1,.8,.38);arm(body,1,.8,.36,-.5)
 body.box(0xe8585a,.42,.66,.32,.02,.22,.16)
 body.cyl(0x9aa8b2,0,.94,0,.13,.18,14)
 head.ball(0xf4f6f2,0,.25,0,.27,.24,.25,14)
 face(head,.24,.22,.3)
 head.cyl(0x20405a,0,.48,0,.22,.14,16)
 head.box(0x20405a,0,.42,.18,.32,.03,.16)
 head.box(gold,0,.5,.2,.07,.06,.02)
}
function merchant(body:Kit,head:Kit){
 body.cyl(ink,0,.1,0,.2,.12,12)
 for(const s of [-1,1])body.cyl(0x55616b,s*.2,.12,0,.11,.08,12,1,0,0,PI/2)
 body.box(0xb38ae8,0,.62,0,.62,.9,.46)
 body.box(0x8cc6d8,0,.62,.235,.44,.42,.02)
 for(let i=0;i<6;i++)body.ball([0xf27e8a,0xffd56a,0x8fd17a][i%3]!,-.14+(i%3)*.14,.5+(i>>1&1)*.18,.21,.05,.05,.04,6)
 arm(body,-1,.95,.3);arm(body,1,.95,.3,-.4)
 body.cyl(0x9aa8b2,0,1.11,0,.12,.16,14)
 head.box(0xb38ae8,0,.18,0,.5,.3,.42)
 face(head,.18,.215,.34)
 for(let i=0;i<6;i++)head.box(i%2?0xfff4e2:0xe8585a,-.25+i*.1,.42,.12,.1,.04,.5,0,.25)
}
function gardener(body:Kit,head:Kit){
 for(const s of [-1,1]){body.box(0x3c4d5a,s*.24,.13,0,.18,.22,.56);for(let i=0;i<3;i++)body.cyl(0x6b7782,s*.24,.13,-.18+i*.18,.08,.2,10,1,0,0,PI/2)}
 body.geo(gardenerDome,0x6fbf73,0,.55,0,1,1,.9)
 body.box(0x8a6542,0,.5,.3,.36,.24,.04)
 arm(body,-1,.66,.3)
 body.cyl(0x7fb4cc,.48,.42,.12,.11,.18,10)
 body.box(0x7fb4cc,.48,.42,.26,.04,.04,.2,0,-.4)
 head.ball(0x6fbf73,0,.16,0,.26,.22,.24,12)
 face(head,.16,.2,.28)
 head.cyl(0x5a8f3e,0,.42,0,.025,.2,6)
 for(const s of [-1,1])head.ball(0x8fd17a,s*.09,.52,0,.1,.035,.06,8)
}
function keeper(body:Kit,head:Kit){
 body.cyl(0xe8585a,0,.08,0,.3,.16,16)
 for(let i=0;i<4;i++)body.cyl(i%2?0xe8585a:0xfaf7ef,0,.25+i*.24,0,.26-i*.03,.24,16,.88)
 body.box(0x20405a,0,1.0,.17,.34,.1,.1)
 arm(body,-1,.92,.36);arm(body,1,.92,.36)
 body.cyl(0x20405a,0,1.14,0,.15,.18,14)
 for(const s of [-1,1])body.cyl(ink,s*.06,.82,.22,.04,.09,8,1,0,PI/2)
 head.cyl(0x20405a,0,.06,0,.2,.1,14)
 head.cyl(0xfff6d0,0,.25,0,.17,.28,14)
 face(head,.25,.16,.22)
 head.cyl(0xe8585a,0,.47,0,.22,.16,14,.2)
}
function owl(body:Kit,head:Kit){
 const brown=0xa27a55,belly=0xf1dfbf,dark=0x6e4f37
 for(let i=0;i<3;i++)body.box([0x6aa59a,0xe8585a,0x8aa0c9][i]!,0,.06+i*.1,0,.6-i*.06,.1,.44,i*.15)
 body.geo(owlBody,brown,0,.62,0,1,1,.9)
 // The pale breast is a shallow panel pressed into the front of the pear.
 body.ball(belly,0,.56,.1,.24,.3,.17,14)
 for(let r=0;r<3;r++)for(let c=-1;c<=1;c++)body.ball(0xdcc6a2,c*.08+(r%2)*.04,.44+r*.1,.3,.04,.025,.02,6)
 for(const s of [-1,1]){body.geo(owlWing,dark,s*.3,.6,-.02,s,1,1,0,0,s*.12);for(const q of [-1,0,1])body.box(0xd9a24a,s*.1+q*.035,.33,.14,.025,.05,.07)}
 body.box(0xfaf7ef,.26,.5,.24,.36,.08,.08,0,0,.4)
 head.ball(brown,0,.2,0,.3,.26,.27,14)
 head.ball(belly,0,.18,.15,.25,.18,.14,12)
 for(const s of [-1,1]){
  head.ball(0xffffff,s*.11,.22,.24,.09,.09,.05,10);head.ball(ink,s*.11,.22,.28,.045,.045,.02,8)
  head.cyl(gold,s*.11,.22,.29,.11,.015,16,1,0,PI/2)
  head.box(dark,s*.18,.47,0,.06,.18,.08,0,0,s*.35)
 }
 head.box(gold,0,.22,.29,.05,.015,.015)
 head.cyl(0xd9a24a,0,.13,.28,.04,.08,6,.1,0,PI/2.3)
}
// 싹둑 the barber is a crab: two claws that are already scissors, a white
// apron, a comb in the pocket and a very fine moustache.
function crab(body:Kit,head:Kit){
 const shell=0xf0705a,steel=0xdfe8ec
 for(const s of [-1,1])for(let i=0;i<3;i++)body.ball(0xd9583f,s*(.3+i*.05),.16,-.16+i*.16,.17,.16,.08,8)
 body.ball(shell,0,.6,0,.56,.46,.42,16)
 body.ball(0xfffaf0,0,.52,.13,.4,.37,.33,14);body.box(0x5fb9a2,.17,.5,.46,.15,.12,.03);body.box(gold,.17,.6,.47,.03,.16,.02)
 for(const s of [-1,1]){
  body.ball(shell,s*.6,.68,.1,.18,.13,.13,10);body.ball(shell,s*.74,.92,.18,.2,.2,.15,12)
  for(const q of [-1,1])body.box(steel,s*.74+q*.08,1.18,.18,.07,.42,.05,0,0,-q*.2)
 }
 for(const s of [-1,1]){head.cyl(shell,s*.17,.1,.1,.05,.3,8);head.ball(0xffffff,s*.17,.31,.12,.13,.14,.12,12);head.ball(ink,s*.17,.31,.225,.065,.08,.03,8);head.ball(0x4b3428,s*.12,-.02,.42,.15,.055,.05,10);head.ball(0xffa08c,s*.32,.02,.34,.08,.05,.04,8)}
 head.box(0xd9b27c,0,.1,-.05,.2,.03,.2)
}
type Who=StopId|'barber'
const builders:Record<Who,[(b:Kit,h:Kit)=>void,number]>={station:[conductor,.95],market:[merchant,1.12],garden:[gardener,.85],seaside:[keeper,1.18],archive:[owl,.95],barber:[crab,.86]}

const paint=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.05})
/** One resident on their own feet, wherever they are. */
export function cityFigure(id:Who,mat=paint()){
 const root=new T.Group(),head=new T.Group(),[build,neck]=builders[id],b=kit(),h=kit();build(b,h);root.name='city-resident-'+id;head.position.y=neck;head.add(h.mesh('city-resident-head',mat));root.add(b.mesh('city-resident-body',mat),head)
 return {root,head,neck}
}
export function cityResidents(scene:T.Object3D){
 const mat=paint()
 const markerMat=new T.MeshBasicMaterial({color:0xffd36a,toneMapped:false})
 const people=[...cityStops,{id:'barber' as const,...barber}].map(s=>{
  const {root,head,neck}=cityFigure(s.id,mat);root.position.set(s.x,.12,s.z);root.rotation.y=s.yaw
  const marker=new T.Mesh(new T.OctahedronGeometry(.16),markerMat);marker.position.y=neck+.95;marker.scale.y=1.5;root.add(marker)
  scene.add(root)
  return {stop:s,root,head,marker,yaw:s.yaw}
 })
 return {tick(t:number,player:{x:number,z:number},waiting:(id:StopId)=>boolean){
  for(const [i,p] of people.entries()){
   const dx=player.x-p.stop.x,dz=player.z-p.stop.z,near=hypot(dx,dz)<7
   const goal=near?atan2(dx,dz):p.stop.yaw+.3*sin(t*.4+i)
   let d=goal-p.yaw;d=atan2(sin(d),cos(d));p.yaw+=d*.08
   p.root.rotation.y=p.yaw
   p.head.position.y=builders[p.stop.id][1]+.02*sin(t*2.2+i)
   p.head.rotation.z=.06*sin(t*1.3+i*2)
   p.marker.visible=p.stop.id!=='barber'&&waiting(p.stop.id)
   p.marker.rotation.y=t*2;p.marker.position.y=builders[p.stop.id][1]+.95+.08*sin(t*3+i)
  }
 }}
}
