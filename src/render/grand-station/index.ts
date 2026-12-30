import {islandNow} from '../../island-time.ts'
import * as T from 'three'
import {station,canBoardCity} from '../../world/city/city.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {group} from '../pets/toys.ts'
import {joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {wallSign} from '../shops/shop-room.ts'
import {aqua,cream,gold,lamps,lathe,navy,trim,warm} from './kit.ts'
import {hall,tower} from './hall.ts'
import {express,shed,wing} from './wings.ts'
import {hillPort} from '../../world/shops/port-names.ts'
import {frontDoors} from './doors.ts'
import {hillHarbour} from '../hill-harbour/index.ts'

/** The terminal as it stands on the island, for other scenes that show it. */
export const terminal:{root?:T.Group}={}
// The grand terminal on the hill: 언덕항구 on today's island.
export function grandStation(home:T.Object3D,site:{x:number,z:number,yaw?:number,seaExpress?:boolean}=station){
 if(!canBoardCity())return {gates:undefined,door(){},tick(){}}
 const g=group(home,site.x/span,highlandLevel/rise,site.z/span);g.scale.set(1/span,1/rise,1/span);g.name='country-train-terminal';terminal.root=g;g.rotation.y=site.yaw??0
 // Each part is baked by itself, so none of them is one heavy step.
 const part=(name:string,seed:number,build:(k:ReturnType<typeof joiner>)=>void)=>{const k=joiner(seed);build(k);g.add(k.bake(name))}
 part('station-ground',211,k=>{
  k.stones(0xd9c3a0,0,0,-1.1,17.3,.5,6.6,2,.7,0x8d7a66)
  for(let i=0;i<3;i++)k.box([0xf1dfbe,0xe6d0a8,0xf1dfbe][i]!,0,.08+.15*i,2.62-.24*i,6.8-.5*i,.16,.56)
  if(!site.seaExpress){k.paving(0xe5cfa9,.0,4.2,11,2.8,6,.8)
  k.pole(0xd98f5a,0,.03,4.2,1.15,.05);k.pole(0xfff0cf,0,.04,4.2,.85,.05);for(let i=0;i<4;i++)k.within(0,.07,4.2,{ry:i*Math.PI/4},()=>k.box(0x2f8f86,0,0,0,i%2?.9:1.5,.03,.14))}
  // Triple lamps stand on the edge of the steps.
  for(const s of [-1,1]){lathe(k,navy,s*3.75,.0,2.55,[[0,0],[.26,0],[.26,.14],[.1,.24],[.06,.5],[.05,2.3],[.1,2.4],[0,2.4]],12);k.tube(navy,.035,[[s*3.75-.42,2.5,2.55],[s*3.75-.3,2.2,2.55],[s*3.75,2.3,2.55],[s*3.75+.3,2.2,2.55],[s*3.75+.42,2.5,2.55]])}
 })
 part('station-hall',223,k=>hall(k,g))
 part('station-towers',227,k=>{for(const s of [-1,1])tower(k,g,s)})
 part('station-wings',229,k=>{for(const s of [-1,1])wing(k,g,s)})
 part('station-shed',233,k=>{shed(k,g,site.seaExpress);if(!site.seaExpress)express(k,g)})
 const harbour=site.seaExpress?hillHarbour(g):undefined
 lamps(g,warm,[-1,1].flatMap(s=>[[s*3.75-.42,2.66,2.55],[s*3.75,2.62,2.55],[s*3.75+.42,2.66,2.55]] as const),.16)
 // Fairy lights along the gable, the cornice and both wings.
 const colors=[0xffc46b,0xff8f9e,0x8fe4d4]
 colors.forEach((c,j)=>lamps(g,c,Array.from({length:24},(_,i)=>i).filter(i=>i%3===j).flatMap(i=>{
  const x=-3.6+i*.313
  return [[x,6.86-.1*Math.sin((i%6)/6*Math.PI),2.42],[Math.sign(x||1)*(5.35+(i%12)*.3),5.5-.08*(i%3),1.62]] as [number,number,number][]
 }),.065,.35,1.7))
 wallSign(g,hillPort,3.2,.86,0,6.42,2.36,['#33475c','#eab54c','#fff4d2'])
 wallSign(g,harbour?'유람선 타는 곳':'꾸버랜드행',2.7,.56,0,3.36,2.6,['#1f8f8a','#eab54c','#fffbe8'])
 // Two halos of light turn about the dome: the way to the future.
 const halo=group(g,0,11.7,-1),rings=[[3.05,.055],[3.45,.035]].map(([r,w],i)=>{const m=new T.Mesh(new T.TorusGeometry(r,w,8,64));litGlass(m,i?0xffd27a:aqua,.55,2);halo.add(m);return m})
 const pearls=group(halo);lamps(pearls,0xfff3c4,[0,1,2].map(i=>[3.05*Math.cos(i*2.094),3.05*Math.sin(i*2.094),0] as const),.15,.6,2)
 const hand=(w:number,h:number,x:number,y:number,z:number)=>{const arm=group(g,x,y,z),m=new T.Mesh(new T.BoxGeometry(w,h,.03),new T.MeshStandardMaterial({color:navy,roughness:.6}));m.position.y=h*.42;arm.add(m);return arm}
 const clocks=[[0,8.5,2.52,1],[-4.35,7.65,2.12,.48],[4.35,7.65,2.12,.48]].map(([x,y,z,s])=>[hand(.09*s!,.5*s!,x!,y!,z!),hand(.06*s!,.76*s!,x!,y!,z!+.02)] as const)
 lathePlinths(g);const doors=frontDoors(g)
 halo.visible=!harbour
 return {
  gates:harbour?.gates,door:doors.set,
  tick(t:number,p:{x:number,z:number}){
   if(Math.hypot(p.x-site.x,p.z-site.z)>70)return
   rings[0]!.rotation.set(Math.PI/2+.16*Math.sin(t*.35),.16*Math.cos(t*.35),0);pearls.rotation.copy(rings[0]!.rotation);pearls.rotateZ(t*.5)
   rings[1]!.rotation.set(Math.PI/2-.2*Math.cos(t*.28),.2*Math.sin(t*.28),0)
   const hour=(islandNow()/3600000+9)%12
   for(const [h,m] of clocks){h.rotation.z=-hour/6*Math.PI;m.rotation.z=-(hour%1)*2*Math.PI}
  }
 }
}
// Golden acorns, the island's own coin, greet everyone at the steps.
function lathePlinths(g:T.Group){
 const k=joiner(239)
 for(const s of [-1,1]){
  k.box(cream,s*5.2,.35,2.5,.7,.7,.7);k.box(trim,s*5.2,.72,2.5,.82,.1,.82)
  lathe(k,gold,s*5.2,.78,2.5,[[0,0],[.12,.02],[.3,.24],[.33,.5],[0,.52]],16);lathe(k,0x9a6236,s*5.2,1.24,2.5,[[.38,0],[.4,.08],[.3,.26],[.08,.34],[.05,.5],[0,.5]],16)
 }
 g.add(k.bake('station-acorns'))
}
