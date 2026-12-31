import {order} from '../../world/plaza/high-street.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {SnackKind} from '../../world/plaza/snack.ts'

export const saunaTales=['어서 와. 서두를 것 없어. 옷은 벌써 갈아입혀 뒀어.','불가마 다음엔 얼음방. 그게 이 집 순서야.','바깥 노천탕에 유자를 띄워 뒀어. 천천히 놀다 가.','계란은 이마에 톡! 깨 먹어야 제맛이지.'] as const
type Till={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,eat:(kind:SnackKind)=>unknown}
/** 탕이's counter: a chat, a cold drink or an egg, and a look at what glows and what freezes. */
export function saunaDesk(item:string,till:Till,hello:()=>string){
 if(item==='sikhye'||item==='egg'){
  if(till.locked())return '저장 상태를 먼저 확인해 줘.'
  if(!order(till.state(),item))return '마일이 부족해.'
  till.save();till.eat(item)
  return item==='egg'?'톡! 껍데기가 깨졌어. 고소해!':'동동 뜬 밥알까지 달콤해. 크, 시원하다!'
 }
 if(item==='fire')return '참나무 장작이 타닥타닥. 볼이 발그레해졌어.'
 if(item==='frost')return '얼음 기둥이 꽁꽁! 손바닥 자국이 남았어.'
 if(item==='shelf')return '만화책을 폈는데… 다음 권이 없어!'
 return '탕이: '+hello()
}
