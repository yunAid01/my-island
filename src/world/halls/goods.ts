import {goodsFrom} from './save.js'
import type {Hall} from './own-rooms.ts'
// Ornaments for both halls. Each stall sells the half that suits its own hall.
// Append only, with `goodsKinds` in save.js.
export type Good={kind:number,name:string,price:number,girth:number,stall:Hall,flat?:true,gate?:true,note:string}
const list:readonly Omit<Good,'kind'>[]=[
 {name:'징검돌',price:10,girth:.3,stall:'garden',flat:true,note:'밟고 다닐 수 있는 둥근 돌.'},
 {name:'하얀 울타리',price:15,girth:.34,stall:'garden',note:'꽃밭을 나눌 때 좋아.'},
 {name:'나무 벤치',price:80,girth:.62,stall:'garden',note:'꽃 옆에 두면 그림 같아.'},
 {name:'정원 등',price:60,girth:.3,stall:'garden',note:'작은 유리 등불.'},
 {name:'새 물그릇',price:120,girth:.42,stall:'garden',note:'새들이 목을 축이는 돌그릇.'},
 {name:'장미 아치',price:260,girth:.75,stall:'garden',gate:true,note:'꽃 아래로 걸어서 지나갈 수 있어.'},
 {name:'꾸익이 토피어리',price:320,girth:.55,stall:'garden',note:'나뭇잎으로 다듬은 꾸익이.'},
 {name:'꽃 분수',price:600,girth:.8,stall:'garden',note:'꽃잎이 떠다니는 작은 분수.'},
 {name:'이끼 통나무',price:45,girth:.6,stall:'bugs',note:'곤충들이 숨기 좋은 폭신한 통나무.'},
 {name:'나비 깃발',price:40,girth:.3,stall:'bugs',note:'나비 두 마리를 수놓은 깃발.'},
 {name:'버섯 등',price:70,girth:.36,stall:'bugs',note:'은은하게 빛나는 버섯 등불.'},
 {name:'무당벌레 의자',price:90,girth:.4,stall:'bugs',note:'일곱 점이 찍힌 동그란 의자.'},
 {name:'개미집 언덕',price:150,girth:.52,stall:'bugs',note:'굴 속이 들여다보이는 작은 언덕.'},
 {name:'벌집 탑',price:280,girth:.5,stall:'bugs',note:'꿀이 똑똑 떨어지는 육각 탑.'},
 {name:'물풀 연못',price:350,girth:.9,stall:'bugs',note:'잠자리가 좋아하는 얕은 연못.'},
 {name:'황금 장수풍뎅이',price:900,girth:.6,stall:'bugs',note:'곤충 박사만 놓는다는 번쩍번쩍 동상.'}
]
export const goods:readonly Good[]=list.map((g,i)=>({kind:goodsFrom+i,...g}))
