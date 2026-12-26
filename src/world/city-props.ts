// Everything on the pavement a person or a car can bump into, in one list: the
// scene builds from these places and the rules stop at the same ones.
import {barber,cityBlocks,cityBounds,cityPlazaFountain,cityRoads,cityStops} from './city-district.ts'
import type {Junction,SignalGroup} from './city-signals.ts'

const {avenue,street,spine,half}=cityRoads,{PI,sin,cos}=Math,sh=2
export type TreeKind='round'|'pine'|'blossom'|'palm'
type Tree=readonly [x:number,z:number,kind:TreeKind,size:number,grate?:true]
const flats=cityBlocks.filter(b=>b.kind==='apartment')
// Street trees keep to the kerb: the middle of the pavement is for walking.
export const cityTrees:readonly Tree[]=[
 ...[-71,-49,-27,13,29,49,71].map((x):Tree=>[x,avenue+half+.62,'round',.85,true]),
 ...[-82,-60,-40,50,72].map((x):Tree=>[x,avenue-half-1.4,'round',.85,true]),
 ...flats.map((b):Tree=>[b.x-b.w/2-1.6,b.z+b.d/2+1.5,'blossom',.8]),
 ...([[-40,20,'pine'],[-16,34,'round'],[-40,36,'blossom'],[-18,18,'pine'],[-58,12,'round'],[56,12,'pine'],[56,-14,'round'],[17.4,-13.6,'blossom'],[58,-6,'pine'],[24,10,'round'],[-58,-17,'round'],[40,10.5,'blossom']] as const).map(([x,z,k]):Tree=>[x,z,k,1]),
 ...[0,1,2,3,4,5].map((i):Tree=>[-58+i*1.4,-24.5-i%2,i%2?'pine':'round',.75]),
 ...[-52,-30,-8,18,54].map((x):Tree=>[x,48.2,'palm',1])
]
type Spot=readonly [x:number,z:number,yaw:number]
export const plazaBenches=[0,1,2,3,4,5].map((a):Spot=>{const ry=a/6*PI*2+.5;return [cityPlazaFountain.x+sin(ry)*6.6,cityPlazaFountain.z+cos(ry)*4.1,ry]})
const along=(from:number,to:number,step:number)=>Array.from({length:Math.ceil((to-from)/step)},(_,i)=>from+i*step)
export const seaLamps=along(cityBounds.minX+6,cityBounds.maxX,12)
export const seaBenches=seaLamps.map((x):Spot=>[x+6,41,0])
export const globePosts=seaLamps.map(x=>[x,41.2] as const)
export const planters=[-1,1].flatMap(s=>([[-25.6,0xf27e8a],[-35.6,0xffd56a]] as const).map(([z,c])=>[s*10.5,z,c] as const))
export const cityBins=[[-16.4,-24.5],[14,-24.5],[8,18.4],[-30,9.7],[30,18.4],[-45,38.5],[45,38.5]] as const
export const festoons=along(-56,-15.9,5)
export const streetlights:readonly Spot[]=[
 ...[-82,-60,-38,-20,18,38,60,82].map((x):Spot=>[x,avenue+half+.75,PI]),
 ...[-71,-49,-27,20,39,61,83].map((x):Spot=>[x,avenue-half-.75,0]),
 ...[-83,-57,-31,-14,14,37,57,83].map((x):Spot=>[x,street-sh-.75,0]),
 ...[-70,-44,-20,17,44,70].map((x):Spot=>[x,street+sh+.75,PI]),
 ...[-6,27].map((z):Spot=>[spine-half-.75,z,PI/2]),...[-2,31].map((z):Spot=>[spine+half+.75,z,-PI/2])
]
type Walk=readonly [x:number,z:number,yaw:number,junction:Junction,group:SignalGroup]
export const walkPosts:readonly Walk[]=[
 ...[-6,6].flatMap((x):Walk[]=>[[x+2.3,avenue-half-.5,0,'avenue','main'],[x-2.3,avenue+half+.5,PI,'avenue','main']]),
 ...[-1,1].map((s):Walk=>[spine+s*(half+.5),-13+s*2.3,s<0?PI/2:-PI/2,'avenue','side']),
 ...[-5.5,5.5].flatMap((x):Walk[]=>[[x+2.3,street-sh-.5,0,'street','main'],[x-2.3,street+sh+.5,PI,'street','main']]),
 ...[9.5,18.6].flatMap(z=>[-1,1].map((s):Walk=>[spine+s*(half+.5),z+s*2.3,s<0?PI/2:-PI/2,'street','side']))
]
// Signal masts and guide-sign gantries: the poles only; arms hang over the road.
export const masts={east:[10.3,avenue+half+.9],west:[-10.3,avenue-half-.9],north:[spine+half+1.2,avenue-half-1.1],street:[8.9,street+sh+.9],south:[spine-half-1.1,21.3],guideEast:[-34,avenue+half+.9],guideNorth:[spine+half+.6,4]} as const
export const signPosts:readonly (readonly [x:number,z:number,yaw:number,faces:[string,number][],top?:number])[]=[
 [-11.6,avenue+half+.75,-PI/2,[['nameAvenue',.9],['limit50',.6]]],[spine+half+.75,-15.2,0,[['nameSpine',.9]]],
 [-11.2,street-sh-.6,-PI/2,[['oneWay',1],['nameStreet',.9],['limit30',.6]]],
 ...([[-8.6,avenue+half+.75,-PI/2],[8.6,avenue-half-.75,PI/2],[-8,street+sh+.75,-PI/2],[spine-half-.75,7,PI],[spine+half+.75,-10.4,0]] as const).map(([x,z,yaw])=>[x,z,yaw,[['crossing',.6]] as [string,number][],2.6] as const),
 [-29.6,avenue-half-.6,PI/2,[['busStop',.5]],2.9]
]
export const marketCart={x:-27.2,z:-4.2} as const
// Car lots beside the station plaza, their sign posts, and the chief's booth.
export const parkingLots=[{x:-17.7,z:-30.1,w:9,d:5.8,sign:'꾸익 렌터카',bg:'#e1f6e8'},{x:17.2,z:-30.3,w:7,d:7.4,sign:'출동 대기소',bg:'#ffe3dc'}] as const
export const policeBooth={x:12.1,z:-29.4} as const
type Prop={x:number,z:number,r:number}
const at=(r:number)=>([x,z]:readonly [number,number,...unknown[]]):Prop=>({x,z,r})
const benches=[...plazaBenches,...seaBenches].flatMap(([x,z,ry])=>[-.55,.55].map(u=>({x:x+cos(ry)*u,z:z-sin(ry)*u,r:.32})))
const archive=cityBlocks.find(b=>b.kind==='archive')!
export const cityProps:readonly Prop[]=[
 ...cityTrees.map(([x,z,,s])=>({x,z,r:.28*s})),...benches,
 ...globePosts.map(at(.2)),...planters.flatMap(([x,z])=>[-.4,.4].map(u=>({x:x+u,z,r:.4}))),...cityBins.map(at(.3)),
 ...festoons.flatMap(x=>[-1,1].map(s=>({x,z:-3+s*2.75,r:.1}))),...streetlights.map(at(.2)),...walkPosts.map(at(.12)),
 ...parkingLots.flatMap(l=>[-l.w/2+.2,-1.2,1.2,l.w/2-.2].map(u=>({x:l.x+u,z:l.z-l.d/2-.35,r:.14}))),{...policeBooth,r:.95},
 ...Object.values(masts).map(at(.22)),...signPosts.map(at(.1)),{...marketCart,r:.95},
 ...[-1.5,0,1.5].map(u=>({x:-24+u,z:avenue-half-1.8,r:.7})),
 ...[...cityStops,barber].map(({x,z})=>({x,z,r:.4})),
 ...cityBlocks.filter(b=>b.kind==='cafe').flatMap(b=>[-1,1].map(s=>({x:b.x+s*2.6,z:b.z+(b.face??1)*(b.d/2+2.2),r:.75}))),
 ...flats.flatMap(b=>[-1,1].flatMap(s=>[-.8,0,.8].map(u=>({x:b.x+s*(b.w/2-1.2)+u,z:b.z+b.d/2+2,r:.45})))),
 ...Array.from({length:8},(_,c)=>({x:archive.x-archive.w/2+1+c*(archive.w-2)/7,z:archive.z+archive.d/2+.9,r:.38}))
]
export const bumps=(x:number,z:number,r:number,list:readonly Prop[]=cityProps)=>list.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r)
