import type {Block,Kind} from './kinds.ts'
import type {RideId} from './rides.ts'
import {playWorks} from './works-play.ts'
import {moreWorks} from './works-more.ts'

// What 꾸익 건설 builds on the home islands. An order is a count in the player's
// log (`build.deck`: 2), so nothing new had to be added to a save.
export type WorkSeat={u:number,v:number,y:number,turn:number,label:string,swing?:0|1,view?:true,ride?:RideId,i?:number,
 // On the lawn beside the piece, or only while nothing is stacked on it.
 lawn?:true,bare?:true}
export type Work={id:string,name:string,say:string,use:string,miles:number,wood:number,shape:Omit<Kind,'name'|'group'|'work'>}
const box=(w:number,d:number,to:number,o:Partial<Block>={}):Block=>({w,d,to,...o})
const both=(b:(s:number)=>Block)=>[-1,1].map(b)
// Local z runs from the beach out to sea. Height 0 is the top of the boards.
export const deckShape={walk:{w:2.2,from:-4.4,to:1.2},stage:{w:4.6,from:1.2,to:4.6},rail:.78,thick:.12} as const
const {walk,stage,rail}=deckShape,walkBlock=box(walk.w,walk.to-walk.from,0,{z:(walk.from+walk.to)/2}),stageBlock=box(stage.w,stage.to-stage.from,0,{z:(stage.from+stage.to)/2})
export const towerShape={foot:2.5,lift:.62,view:8.1,viewHalf:1.75,top:15.6} as const
export const swingShape={half:2.15,foot:1,gap:.98,bar:2.45} as const
export const springShape={r:2.3,rim:.52,water:.4,seat:1.42} as const
export const works:readonly Work[]=[
 {id:'deck',name:'낚시 데크',say:'바다 위로 뻗은 나무 데크. 기둥이 바닥까지 닿아 있어.',use:'데크 끝에서 바다낚시를 할 수 있어',miles:600,wood:12,shape:{
  wet:true,slope:.5,base:box(1.9,.7,0,{z:walk.from+.4}),bulk:[{...walkBlock,from:-1.2},{...stageBlock,from:-1.2}],floors:[walkBlock,stageBlock],top:box(stage.w-.5,stage.to-stage.from-.4,0,{z:(stage.from+stage.to)/2}),
  solids:[...both(s=>box(.14,3.5,rail,{x:s*(walk.w/2-.07),z:-.55})),...both(s=>box(.14,stage.to-stage.from,rail,{x:s*(stage.w/2-.07),z:(stage.from+stage.to)/2})),...both(s=>box((stage.w-walk.w)/2,.14,rail,{x:s*(stage.w+walk.w)/4,z:stage.from+.07}))]}},
 {id:'tower',name:'꾸쿄타워',say:'섬 어디서나 보이는 빨간 철탑. 밤에는 불이 켜져.',use:'엘리베이터로 전망대에 올라갈 수 있어',miles:3000,wood:20,shape:{
  tall:true,slope:.45,base:box(5.9,5.9,0),bulk:[box(4.4,4.4,towerShape.top,{from:3.1})],
  solids:[...[-1,1].flatMap(x=>both(z=>box(1,1,1.9,{x:x*towerShape.foot,z:z*towerShape.foot}))),box(towerShape.lift*2,towerShape.lift*2,towerShape.view)],
  seats:[-.62,.62].map(u=>({u,v:1.18,y:towerShape.view,turn:0,label:'전망대 올라가기',view:true}))}},
 {id:'swing',name:'둘이 타는 그네',say:'나란히 앉는 튼튼한 나무 그네.',use:'친구와 함께 탈 수 있어',miles:450,wood:8,shape:{
  slope:.2,base:box(swingShape.half*2+.3,swingShape.foot*2+.2,0),bulk:[box(3.7,3.6,2.7,{from:.2})],solids:both(s=>box(.34,swingShape.foot*2+.2,2.4,{x:s*swingShape.half})),
  seats:([0,1] as const).map(swing=>({u:(swing?1:-1)*swingShape.gap,v:0,y:0,turn:0,label:'그네 타기',swing}))}},
 {id:'spring',name:'바위 노천탕',say:'바위로 두른 따뜻한 탕. 김이 모락모락 올라와.',use:'넷이서 몸을 담글 수 있어',miles:1200,wood:6,shape:{
  slope:.25,round:false,base:{w:4.7,d:4.7,r:2.35,to:0},solids:[{w:4.7,d:4.7,r:2.35,to:.6}],
  seats:[0,1,2,3].map(i=>{const a=Math.PI/4+i*Math.PI/2;return {u:springShape.seat*Math.sin(a),v:springShape.seat*Math.cos(a),y:-.12,turn:225+i*90,label:'노천탕 들어가기'}})}},
 // Append only: the place in this list is what a save holds.
 ...playWorks,
 ...moreWorks
]
export const workCode=320,workLimit=9
export const isWork=(code:number)=>code>=workCode&&code<workCode+works.length
export const workOf=(code:number)=>works[code-workCode]
type Log={isles?:Record<string,number>}
type Purse=Log&{miles:number,wood:number}
const key=(code:number)=>'build.'+works[code-workCode]!.id
export const owned=(s:Log,code:number)=>s.isles?.[key(code)]??0
// Paying and receiving are one step: a refused order changes nothing.
export function order(s:Purse,code:number){
 const w=workOf(code)
 if(!w)return '지금은 지을 수 없어.'
 if(owned(s,code)>=workLimit)return '같은 건 '+workLimit+'개까지만 지을 수 있어.'
 if(s.miles<w.miles)return '마일이 '+(w.miles-s.miles).toLocaleString('ko')+' 모자라.'
 if(s.wood<w.wood)return '목재가 '+(w.wood-s.wood)+'개 모자라. 나무를 베어 모아 줘.'
 s.miles-=w.miles;s.wood-=w.wood
 s.isles={...s.isles,[key(code)]:owned(s,code)+1}
 return ''
}
