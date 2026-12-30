import type {IsleId} from '../../travel/station-lines.ts'
import type {IslesLog} from './log.js'

export type Slot='rod'|'float'|'reel'|'bait'
export type Charm='book'|'cap'|'blossom'|'bear'|'star'|'clip'|'neon'|'bolt'|'ticket'|'cone'|'chip'|'moon'
/** Paint for a rod: shaft, tip, thread, guides, bands. */
export type Paint=readonly [number,number,number,number,number?]
/** Every number is a gentle nudge: window widens a good hit, rare calls rarer fish,
 *  quick shortens the wait, calm slows the fish down. stars: bought with paper stars from monsters. */
export type Tackle={id:string,isle:IsleId,slot:Slot,name:string,note:string,cost:number,stars?:true,base:number,paint:Paint,charm:Charm,
 window?:number,rare?:number,quick?:number,calm?:number,packs?:number}
const list=(isle:IsleId,slot:Slot,rows:readonly (readonly [string,string,string,number,number,Paint,Charm,Partial<Tackle>])[]):Tackle[]=>
 rows.map(([id,name,note,cost,base,paint,charm,more])=>({id,isle,slot,name,note,cost,base,paint,charm,...more}))
// base: which grip or reel of 꾸익섬 the piece is built on. The save keeps the id.
export const tackles:readonly Tackle[]=[
 ...list('dankook','rod',[
  ['pencil','연필 낚싯대','틀리면 지우개 쪽으로 다시 던지면 된다.',260,1,[0xf2b632,0xf6dcb0,0xe8604f,0xc9d3da,0xffd45e],'clip',{window:.2,rare:.02}],
  ['blossom','벚꽃길 낚싯대','휘두를 때마다 꽃잎 냄새가 난다.',520,4,[0x9a6a55,0xffc6d8,0xf59ab8,0xffe2ea],'blossom',{window:.3,rare:.05,quick:.1}],
  ['bearpaw','곰상 낚싯대','손잡이가 곰 발바닥처럼 폭신하다.',860,5,[0x8a5a3a,0xe8c79a,0xf2b632,0xf2b632,0xa8744a],'bear',{window:.42,rare:.06,calm:.03}],
  ['varsity','과잠 낚싯대','소매 색 그대로. 어깨에 힘이 들어간다.',1300,3,[0x1f4f8f,0xfff6e2,0xf2b632,0xfff6e2,0x3f73b8],'star',{window:.5,rare:.09}],
  ['honor','만점 낚싯대','기말고사 대마왕도 고개를 끄덕인다.',45,6,[0xb8433f,0xfff0b8,0xffd84d,0xffd84d,0xe25a4b],'cap',{window:.7,rare:.15,calm:.04,stars:true}]
 ]),
 ...list('dankook','float',[
  ['eraser','지우개 찌','놓친 기억은 지워 준다.',110,0,[0xffffff,0x3f73b8,0xf59ab8,0xffffff],'book',{quick:.15}],
  ['acorn','도토리 찌','폭포공원 다람쥐가 빌려준 것.',220,0,[0xc98a4a,0x7a4f2c,0x8fae55,0xe8c48d],'bear',{quick:.2,rare:.02}],
  ['alarm','알람시계 찌','물고기가 물면 심장이 따르릉.',30,0,[0xf25f4c,0xffd45e,0xfffaf0,0xffd45e],'star',{quick:.45,stars:true}],
  ['gradcap','학사모 찌','던질 때마다 졸업하는 기분.',480,0,[0x2a2f52,0xf3cf6a,0xf3cf6a,0xfffaf0],'cap',{quick:.25,rare:.05}]
 ]),
 ...list('dankook','reel',[
  ['tape','수정테이프 릴','스르륵, 실수가 감긴다.',300,1,[0x8fd0e6,0xffffff,0x3f8fa8,0xffffff],'clip',{calm:.05}],
  ['medal','DKRC 메달 릴','함께 뛴 만큼 부드럽게 돈다.',900,3,[0x2f6fe0,0xffd45e,0xff7a45,0xffd45e],'star',{calm:.09,window:.08}]
 ]),
 ...list('dankook','bait',[
  ['kimbap','꼬마김밥 미끼','캠퍼스 물고기는 입맛이 학생 같다.',30,0,[0x2f3a2c,0xfffaf0,0xf2b632,0xe8604f],'clip',{packs:5,quick:.3}],
  ['petalbait','벚꽃 떡밥','드문 물고기가 향기를 따라온다.',60,0,[0xf59ab8,0xffe2ea,0xffffff,0x7fae62],'blossom',{packs:5,rare:.12}],
  ['starbait','족보 떡밥','전설도 이건 못 참는다.',12,0,[0xffd84d,0xfff3b0,0xf0a92e,0xffffff],'star',{packs:3,rare:.3,stars:true}]
 ]),
 ...list('future-city','rod',[
  ['antenna','안테나 낚싯대','물고기 방송국 주파수를 잡는다.',280,1,[0xc4ccd4,0xff5a4a,0x5b7fc4,0xe6edf2,0x9aa6b4],'chip',{window:.2,quick:.08}],
  ['strap','버스 손잡이 낚싯대','흔들려도 놓치지 않는다.',560,2,[0xe2a52f,0xfff3d0,0x5a9f66,0xc4ccd4,0xf3c55c],'ticket',{window:.36,calm:.03}],
  ['cone','공사장 낚싯대','안전 제일! 줄도 튼튼하다.',880,5,[0xf07a32,0xfffaf0,0xfffaf0,0x3a3540,0xfffaf0],'cone',{window:.45,rare:.05,calm:.04}],
  ['neon','네온 낚싯대','밤바다에 선 하나를 그린다.',1400,3,[0x2b2740,0x54e6dc,0xff5fa8,0xffe26a,0x54e6dc],'neon',{window:.5,rare:.1}],
  ['volt','대장 로봇 낚싯대','로봇의 휴가 선물. 찌릿하다.',45,6,[0xf2b632,0x9fe6f0,0x3a4250,0x9fe6f0,0x3a4250],'bolt',{window:.7,rare:.14,quick:.12,stars:true}]
 ]),
 ...list('future-city','float',[
  ['signal','신호등 찌','초록불이면 기다리고, 빨간불이면 당긴다.',130,0,[0x3a4250,0xff5a4a,0xffc23a,0x5fd38a],'chip',{quick:.18}],
  ['capsule','캡슐 뽑기 찌','반은 투명하고 반은 설렌다.',240,0,[0x63c7e8,0xfffaf0,0xff7a9c,0xffffff],'star',{quick:.15,rare:.03}],
  ['drone','꼬마 드론 찌','물 위에 딱 서서 꼼짝하지 않는다.',30,0,[0xf4f6fb,0x5b7fc4,0xff8a3c,0x9fe6f0],'bolt',{quick:.4,rare:.02,stars:true}],
  ['disco','미러볼 찌','물속에 별이 빙글빙글 돈다.',520,0,[0xc9d3e6,0xff9ad8,0x9fe6f0,0xffffff],'moon',{quick:.2,rare:.06}]
 ]),
 ...list('future-city','reel',[
  ['token','교통카드 릴','삑! 환승하듯 가볍게 감긴다.',320,1,[0x3f9a8c,0xffd45e,0xfffaf0,0xffd45e],'ticket',{calm:.05}],
  ['motor','전동 모터 릴','위이잉. 팔이 하나도 안 아프다.',980,2,[0x3a4250,0xff8a3c,0x9fe6f0,0xff8a3c],'bolt',{calm:.1,window:.06}]
 ]),
 ...list('future-city','bait',[
  ['snack','자판기 과자 미끼','바삭 소리에 물고기가 모인다.',30,0,[0xe8604f,0xffd45e,0xfffaf0,0xf2b632],'chip',{packs:5,quick:.3}],
  ['glow','야광 젤리 미끼','드문 물고기는 빛나는 걸 좋아한다.',60,0,[0x54e6dc,0xc9fff6,0xff5fa8,0xffffff],'neon',{packs:5,rare:.12}],
  ['battery','황금 건전지 미끼','전설도 깨우는 백 퍼센트 충전.',12,0,[0xffd84d,0x3a3540,0xf0a92e,0xffffff],'bolt',{packs:3,rare:.3,stars:true}]
 ])
]
export const tackleOf=(id:string)=>tackles.find(t=>t.id===id)
/** A rod, float or reel is one's own for good; bait is counted in casts. */
export const stockOf=(log:IslesLog,t:Tackle)=>log['gear.'+t.id]??0
/** `wear.rod` holds the piece's place in this list, counted from one. */
export function wornTackle(log:IslesLog,slot:Slot){
 const t=tackles[(log['wear.'+slot]??0)-1]
 return t?.slot===slot&&stockOf(log,t)>0?t:undefined
}
export function wearTackle(log:IslesLog,slot:Slot,id?:string){
 if(!id){delete log['wear.'+slot];return true}
 const i=tackles.findIndex(t=>t.id===id&&t.slot===slot)
 if(i<0||!stockOf(log,tackles[i]!))return false
 log['wear.'+slot]=i+1;return true
}
/** Pays with what the purse holds and puts it on. Answers what was paid in miles. */
export function buyTackle(log:IslesLog,id:string,miles:number){
 const t=tackleOf(id);if(!t||t.slot!=='bait'&&stockOf(log,t))return
 if((t.stars?log['star.all']??0:miles)<t.cost)return
 if(t.stars){const left=log['star.all']!-t.cost;if(left)log['star.all']=left;else delete log['star.all']}
 log['gear.'+id]=stockOf(log,t)+(t.packs??1);wearTackle(log,t.slot,id)
 return t.stars?0:t.cost
}
/** What the whole outfit adds up to; a bait counts only while some is left. */
export function boons(log:IslesLog){
 const on=(['rod','float','reel','bait'] as const).map(s=>wornTackle(log,s)),sum=(k:'window'|'rare'|'quick'|'calm')=>on.reduce((n,t)=>n+(t?.[k]??0),0)
 return {window:sum('window'),rare:sum('rare'),quick:Math.min(.75,sum('quick')),calm:Math.min(.14,sum('calm'))}
}
export function useBait(log:IslesLog){
 const t=wornTackle(log,'bait');if(!t)return
 const left=stockOf(log,t)-1;if(left)log['gear.'+t.id]=left;else{delete log['gear.'+t.id];delete log['wear.bait']}
 return {t,left}
}
