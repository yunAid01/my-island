import {recipes} from '../homes/yard.ts'
import {decorShop,isBarrel,type DecorKind} from '../plaza/village-decor.ts'
import {isFlower,flowerRadius} from '../nature/flower-decor.ts'
import {workCode,works,type WorkSeat} from './works.ts'
import {hookAt,petHouse} from '../pet-home/data.ts'

// A block of a piece in its own frame, metres. Rounds use r instead of w and d.
export type Block={x?:number,z?:number,w:number,d:number,r?:number,from?:number,to:number}
export type Group='fence'|'castle'|'path'|'garden'|'works'|'prop'
export type Kind={name:string,group:Group,solids:readonly Block[],
 // What must rest on something, and what others may rest on.
 base:Block,top?:Block,
 // Length from joint to joint, for pieces that link into a line.
 run?:number,round?:boolean,flat?:boolean,gate?:boolean,
 // The steepest ground, end to end, its footing can hide.
 slope:number,prop?:DecorKind,slot?:number,
 // Built by 꾸익 건설: room it takes besides its solids, what can be walked on,
 // where to sit. A wet one reaches out over the sea from its base on the beach.
 work?:number,bulk?:readonly Block[],floors?:readonly Block[],seats?:readonly WorkSeat[],wet?:boolean,tall?:boolean,
 // The one pet house every home has. It is drawn and lived in elsewhere.
 pet?:true}
const box=(w:number,d:number,to:number,from=0,x=0):Block=>({x,w,d,from,to})
const disc=(r:number,to:number,from=0):Block=>({w:r*2,d:r*2,r,from,to})
const fence=(name:string,d=.16,h=.9):Kind=>({name,group:'fence',run:1.6,solids:[box(1.6,d,h)],base:box(1.6,d,0),slope:.55})
const wall=(name:string,run:number,h=1.6,flat=true):Kind=>({name,group:'castle',run,solids:[box(run,.7,h)],base:box(run,.7,0),slope:.8,...flat?{top:box(run+.5,.7,h)}:{}})
const drum=(name:string,h:number,flat:boolean):Kind=>({name,group:'castle',round:true,solids:[disc(1.2,h)],base:disc(1.2,0),slope:.8,...flat?{top:disc(1.2,h)}:{}})
const slab=(name:string,w:number,r?:number):Kind=>({name,group:'path',flat:true,solids:[],base:r?disc(r,0):box(w,w,0),slope:.1})
// A resting body sits this far above its feet.
const hip=.4
// Append only: the place in this list is what a save holds.
const pieces:Kind[]=[
 fence('나무 울타리'),fence('통나무 울타리'),{...fence('돌담',.5,.7),slope:.6,top:box(2,.5,.7)},fence('산울타리',.56,.95),
 fence('무쇠 울타리',.14,1.05),fence('대나무 울타리',.14,1.1),
 {name:'울타리 문',group:'fence',run:3,gate:true,solids:[box(.24,.24,1.25,0,-1.38),box(.24,.24,1.25,0,1.38)],base:box(3,.2,0),slope:.4},
 wall('성벽',2),wall('성벽 반 칸',1),wall('창 난 성벽',2),wall('성가퀴',2,.72,false),
 drum('둥근 탑',1.6,true),drum('탑 성가퀴',.72,false),drum('탑 지붕',2.3,false),
 {name:'성문',group:'castle',run:4.4,gate:true,solids:[box(.9,1,3.2,0,-1.75),box(.9,1,3.2,0,1.75),box(2.7,1,3.2,2.45)],base:box(4.4,1,0),top:box(4.4,.9,3.2),slope:.5},
 {name:'네모 기둥',group:'castle',round:true,solids:[box(.9,.9,1.6)],base:box(.9,.9,0),top:box(.9,.9,1.6),slope:.6},
 {name:'깃발',group:'castle',solids:[disc(.15,2.6)],base:disc(.17,0),slope:.12},
 {name:'돌 등',group:'garden',solids:[disc(.24,.95)],base:disc(.24,0),slope:.12},
 slab('돌바닥',1.2),slab('나무 바닥',1.2),slab('디딤돌',.8,.4),
 {name:'꽃 화단',group:'garden',solids:[box(1.2,.46,.42)],base:box(1.2,.46,0),slope:.12},
 {name:'동글 나무',group:'garden',solids:[disc(.42,1.4)],base:disc(.27,0),slope:.12},
 {name:'나무 상자',group:'garden',solids:[box(.7,.7,.66)],base:box(.7,.7,0),top:box(.7,.7,.66),slope:.12,seats:[{u:0,v:0,y:.66-hip,turn:0,label:'상자에 걸터앉기',bare:true}]}
]
// Ornaments bought earlier keep their own shape and blocking size.
const wide=new Set<DecorKind>(['bench','bloom'])
const radius=(k:DecorKind)=>isFlower(k)?flowerRadius(k)-.32:k==='table'||k==='fir'?.62:.4
const wideFlower:Partial<Record<DecorKind,number>>={tulipbed:.8,lavender:.8,flowerheart:.8,rosearch:.8}
// Two on the sunset bench, and two on the grass at either side of the tea table.
export const propSeats:Partial<Record<DecorKind,readonly WorkSeat[]>>={
 bench:[-.44,.44].map(u=>({u,v:.02,y:.64-hip,turn:0,label:'벤치에 앉기'})),
 table:[0,180].map(turn=>({u:0,v:turn?1.02:-1.02,y:.02-hip,turn,label:'찻상에 앉기',lawn:true as const}))}
function ornament(name:string,prop:DecorKind,slot?:number):Kind{
 const r=wideFlower[prop]??Math.max(.18,radius(prop)),b=wide.has(prop)?box(1.5,.76,.9):disc(r,1.4)
 // Beds are walked through, and the arch is walked under.
 const soft=isFlower(prop)&&!flowerRadius(prop)
 return {name,group:'prop',...propSeats[prop]?{seats:propSeats[prop]}:{},solids:soft?[]:[b],base:{...b,to:0},slope:.12,prop,...slot===undefined?{}:{slot}}
}
export const slotCode=64,propCode=128,petHouseCode=448
// Always there and never bought: put away, it waits beside the home by itself.
const {half,deep}=petHouse,cottage:Kind={name:'펫 집',group:'prop',pet:true,slope:.16,base:{x:-.1,z:.8,w:5.9,d:4.4,to:0},
 solids:[box(half*2+.2,deep*2+.2,2.6),box(.24,2.4,1.1,0,hookAt(0).x),{...disc(.12,1.2),x:-half-1.02,z:deep+.45}],bulk:[{...box(2.8,1.7,1.9),z:deep+.95}]}
/** Stands on bare ground only, with its whole footing clear. */
export const heavy=(k:Kind)=>k.work!==undefined||!!k.pet
const decorKinds=decorShop.filter(d=>!isBarrel(d.kind))
export function kindOf(code:number):Kind|undefined{return table.get(code)}
const table=new Map<number,Kind>([
 ...pieces.map((k,i)=>[i,k] as const),
 // One entry for each of the twenty yard pieces, which are never duplicated.
 ...recipes.map((r,i)=>[slotCode+i,ornament(r.name,r.kind,i)] as const),
 ...decorKinds.map((d,i)=>[propCode+i,ornament(d.name,d.kind)] as const),
 ...works.map((w,i):[number,Kind]=>[workCode+i,{...w.shape,name:w.name,group:'works',work:i}]),
 [petHouseCode,cottage]
])
export const pieceCodes=pieces.map((_,i)=>i)
export const propCodeOf=(kind:DecorKind)=>{const i=decorKinds.findIndex(d=>d.kind===kind);return i<0?-1:propCode+i}
// Colours laid over the pale base of each piece.
export const tints=[['본래 색',0xffffff],['꿀빛',0xf4c987],['벽돌빛',0xe08a70],['분홍',0xf5b3c0],['하늘',0xa6cfe6],['풀빛',0xaecf8f],['라벤더',0xc7b4e4],['먹빛',0x8b8f98]] as const
