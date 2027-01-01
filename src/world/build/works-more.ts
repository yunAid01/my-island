import type {Block} from './kinds.ts'
import type {Work} from './works.ts'
import {rideSeats} from './rides.ts'
import {balloonShape,cupShape,fountainShape,poolShape,slideShape,trainShape,vikingShape} from './rides-more.ts'

// The third page of 꾸익 건설: ten more, from a campfire to a hot air balloon.
const box=(w:number,d:number,to:number,o:Partial<Block>={}):Block=>({w,d,to,...o})
const disc=(r:number,to:number,from=0,o:Partial<Block>={}):Block=>({w:r*2,d:r*2,r,from,to,...o})
const hip=.4,round=(n:number,r:number,first=0)=>Array.from({length:n},(_,i)=>{const a=first+i*360/n,q=a*Math.PI/180;return {a,u:r*Math.sin(q),v:r*Math.cos(q)}})
export const treeShape={deck:4.15,half:1.9,trunk:.72,rail:1.62} as const
export const hallShape={floor:.62,half:1.95,post:1.62,eave:3.05} as const
export const logShape={r:1.72,high:.44} as const
export const moreWorks:readonly Work[]=[
 {id:'balloon',name:'무지개 열기구',say:'줄에 매여 오르내리는 알록달록 커다란 풍선.',use:'둘이 타면 하늘로 천천히 떠올라',miles:3600,wood:16,shape:{
  tall:true,slope:.3,base:disc(1.75,0),solids:[disc(1.75,.7)],bulk:[disc(2.3,balloonShape.high+8,2.2)],seats:rideSeats('balloon',2,'열기구 타기')}},
 {id:'train',name:'꼬마 기차',say:'칙칙폭폭 작은 선로를 도는 증기 기관차.',use:'기관차와 객차에 넷이 탈 수 있어',miles:2800,wood:22,shape:{
  slope:.3,base:disc(trainShape.out,0),solids:[disc(trainShape.out,.5)],bulk:[disc(trainShape.out,2.6)],seats:rideSeats('train',trainShape.cars,'꼬마 기차 타기')}},
 {id:'viking',name:'바이킹',say:'용머리 배가 앞뒤로 크게 흔들려.',use:'넷이 마주 보고 탈 수 있어',miles:3200,wood:26,shape:{
  tall:true,slope:.35,base:box(7,3.3,0),solids:[box(7,3.3,.5)],bulk:[box(7.6,3.1,vikingShape.axle+.6,{from:.6})],seats:rideSeats('viking',4,'바이킹 타기')}},
 {id:'cups',name:'빙글빙글 찻잔',say:'커다란 찻주전자 둘레를 도는 찻잔 네 개.',use:'찻잔마다 한 명씩 탈 수 있어',miles:2200,wood:14,shape:{
  slope:.3,base:disc(cupShape.floor,0),solids:[disc(cupShape.floor,.5)],bulk:[disc(cupShape.floor,2.2)],seats:rideSeats('cups',cupShape.cups,'찻잔 타기')}},
 {id:'slide',name:'빙글 미끄럼틀',say:'탑을 한 바퀴 돌아 내려오는 빨간 미끄럼틀.',use:'셋이 줄줄이 탈 수 있어',miles:1500,wood:16,shape:{
  tall:true,slope:.25,base:disc(2.35,0),solids:[disc(2.35,.6)],bulk:[disc(2.45,slideShape.top+3.2)],seats:rideSeats('slide',slideShape.riders,'미끄럼틀 타기')}},
 {id:'pool',name:'튜브 수영장',say:'동동 떠다니는 튜브 네 개와 노란 오리.',use:'튜브에 누워 둥둥 떠다닐 수 있어',miles:1600,wood:8,shape:{
  slope:.25,base:disc(poolShape.r+.12,0),solids:[disc(poolShape.r+.12,poolShape.rim)],seats:rideSeats('pool',poolShape.tubes,'튜브 타기')}},
 {id:'treehouse',name:'나무 위 집',say:'큰 나무에 얹은 작은 오두막. 밤에는 창이 밝아.',use:'난간에 둘이 나란히 설 수 있어',miles:3400,wood:40,shape:{
  tall:true,slope:.4,base:box(3.5,3.5,0),solids:[disc(1,treeShape.deck),box(.8,.5,2.2,{z:treeShape.half-.12})],bulk:[box(4.3,4.3,9.6,{from:2.4})],
  seats:[-.66,.66].map(u=>({u,v:treeShape.rail-.42,y:treeShape.deck,turn:0,label:'나무 위 집 올라가기',view:true as const}))}},
 {id:'pavilion',name:'한옥 정자',say:'기와지붕 아래 시원한 마루. 처마 끝에 등이 달려 있어.',use:'마루에 넷이 걸터앉아 쉴 수 있어',miles:2000,wood:24,shape:{
  slope:.4,base:box(hallShape.half*2,hallShape.half*2,0),solids:[box(hallShape.half*2,hallShape.half*2,hallShape.floor)],bulk:[box(5,5,5,{from:2.4})],
  seats:[[-.6,0],[.6,0],[0,90],[0,-90]].map(([u,turn])=>{const v=hallShape.half-.16;return {u:turn?Math.sign(turn)*v:u!,v:turn?0:v,y:hallShape.floor-hip,turn:turn!,label:'정자에 앉기'}})}},
 {id:'campfire',name:'모닥불 자리',say:'통나무를 둘러 놓은 모닥불. 타닥타닥 불꽃이 춤춰.',use:'넷이 둘러앉아 불멍할 수 있어',miles:400,wood:10,shape:{
  slope:.16,base:disc(2.05,0),solids:[disc(.72,.7),...round(4,logShape.r,45).map(({u,v})=>disc(.42,logShape.high,0,{x:u,z:v}))],
  seats:round(4,logShape.r-.06,45).map(({a,u,v})=>({u,v,y:logShape.high-hip,turn:a+180,label:'모닥불 앞에 앉기'}))}},
 {id:'fountain',name:'별 분수',say:'황금 별 아래로 물이 쏟아지는 하얀 분수.',use:'물가에 넷이 걸터앉을 수 있어',miles:1400,wood:4,shape:{
  slope:.3,base:disc(fountainShape.r+.15,0),solids:[disc(fountainShape.r+.15,fountainShape.rim)],bulk:[disc(1.2,3.2)],
  seats:round(4,fountainShape.r-.05).map(({a,u,v})=>({u,v,y:fountainShape.rim-hip,turn:a,label:'분수에 걸터앉기'}))}}
]
