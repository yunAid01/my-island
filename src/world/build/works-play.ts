import type {Block} from './kinds.ts'
import type {Work} from './works.ts'
import {bounceShape,millShape,rideSeats,roundShape,seesawShape,wheelShape} from './rides.ts'

// The second page of 꾸익 건설: rides that turn, tip and bounce, and a windmill.
const box=(w:number,d:number,to:number,o:Partial<Block>={}):Block=>({w,d,to,...o})
const disc=(r:number,to:number,from=0):Block=>({w:r*2,d:r*2,r,from,to})
export const wheelDeck={w:6.6,d:3.2} as const
export const playWorks:readonly Work[]=[
 {id:'wheel',name:'대관람차',say:'여섯 칸이 천천히 도는 커다란 바퀴. 밤에는 반짝반짝해.',use:'꼭대기에서 섬을 내려다볼 수 있어',miles:5000,wood:30,shape:{
  tall:true,slope:.4,base:box(wheelDeck.w,wheelDeck.d,0),solids:[box(wheelDeck.w,wheelDeck.d,.6)],
  bulk:[box((wheelShape.r+.95)*2,2.3,wheelShape.axle+wheelShape.r+.4,{from:1.2})],seats:rideSeats('wheel',wheelShape.cars,'대관람차 타기')}},
 {id:'round',name:'회전목마',say:'네 마리 목마가 오르내리며 도는 작은 회전목마.',use:'넷이서 목마를 탈 수 있어',miles:2400,wood:18,shape:{
  slope:.3,base:disc(roundShape.floor,0),solids:[disc(roundShape.floor,.5)],bulk:[disc(roundShape.floor+.2,5.4,.4)],seats:rideSeats('round',roundShape.horses,'회전목마 타기')}},
 {id:'seesaw',name:'시소',say:'양쪽에 하나씩 앉는 알록달록 나무 시소.',use:'친구와 마주 보고 탈 수 있어',miles:350,wood:6,shape:{
  slope:.12,base:box(4.5,1,0),solids:[box(4.5,.8,1)],seats:rideSeats('seesaw',2,'시소 타기').map(s=>({...s,label:'시소 타기'}))}},
 {id:'bounce',name:'트램펄린',say:'별이 그려진 동그란 트램펄린. 가끔 한 바퀴 돌아.',use:'둘이서 통통 뛸 수 있어',miles:700,wood:4,shape:{
  slope:.2,base:disc(bounceShape.r+.1,0),solids:[disc(bounceShape.r+.1,.7)],seats:rideSeats('bounce',2,'트램펄린 뛰기')}},
 {id:'mill',name:'빨간 지붕 풍차',say:'바람개비 날개가 도는 하얀 풍차. 창에 불이 들어와.',use:'앞 벤치에 둘이 앉아 쉴 수 있어',miles:1800,wood:24,shape:{
  tall:true,slope:.3,base:box(3.6,4.4,0,{z:.4}),solids:[disc(1.62,6.4),box(2,.56,.5,{z:2.2})],
  bulk:[box(millShape.sail*2+.2,.5,millShape.hub+millShape.sail,{z:millShape.out,from:millShape.hub-millShape.sail})],
  seats:[-.48,.48].map(u=>({u,v:2.28,y:.1,turn:0,label:'앉아서 쉬기'}))}}
]
