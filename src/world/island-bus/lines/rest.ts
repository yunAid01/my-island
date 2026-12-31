import {lines} from './plan.ts'
import type {Node} from './yard-walk.ts'

// What the drivers do while nobody wants to ride. Two or three meet at a
// platform or by the hall, talk, part again, sit down with a cup, stretch, look their bus
// over. The clock decides, so everybody sees the same break; each has his own
// hours, so they never move in step.
export type Act='stand'|'sit'|'stretch'|'look'|'chat'|'sip'
export type Rest={act:Act,at:Node,/** Which way he looks when nobody talks to him. */yaw:number}
type Hour=readonly [from:number,act:Act,at:Node,yaw?:number]
/** Seconds until the break starts all over. */
export const breakTime=160
const bench=-Math.PI/2,bus=Math.PI
const days:readonly (readonly Hour[])[]=[
 // 24: calls on 40, has a cup, joins the others by the hall, then stands at 40's bench.
 [[0,'chat','right1'],[30,'stretch','post0'],[42,'sip','seat0',bench],[56,'chat','west2'],[100,'look','nose0',bus],[112,'chat','post1'],[142,'sip','post0']],
 // 40: at home to 24, then over to the hall, and later on his bench with callers.
 [[0,'chat','post1'],[34,'look','nose1',bus],[44,'chat','south2'],[104,'sip','seat1',bench],[116,'chat','seat1',bench],[144,'stretch','post1']],
 // 720-3: a slow start, first by the hall, last to come to the bench of 40.
 [[0,'sip','seat2',bench],[14,'stretch','post2'],[26,'look','nose2',bus],[38,'chat','north2'],[115,'chat','right1'],[138,'sip','post2']],
 // 59 waits on the hill by itself: its driver strolls along the bus.
 [[0,'stand','lawn3',Math.PI/2],[14,'stretch','lawn3',Math.PI/2],[28,'look','tail3',Math.PI/2],[44,'sip','lawn3',Math.PI/2],[70,'look','tail3',Math.PI/2],[90,'stretch','lawn3',Math.PI/2],[108,'sip','tail3',Math.PI/2],[134,'look','lawn3',Math.PI/2]]
]
export const postOf=(line:number):Node=>lines[line]!.base==='terminal'?`post${line}`:`lawn${line}`
export function restAt(line:number,seconds:number):Rest{
 const t=((seconds%breakTime)+breakTime)%breakTime,[,act,at,yaw=0]=days[line]!.filter(h=>h[0]<=t).at(-1)!
 return {act,at,yaw}
}
/** What they say, a question and an answer at a time. */
export const words=[
 '오늘 손님 많았어?','말도 마, 꽉 찼어!','커피 한 잔 할래?','좋지, 고마워!','바다 색 좀 봐~','오늘 진짜 예쁘다',
 '내 모자 어때?','하하, 잘 어울려!','점심은 뭐 먹지?','생선구이 어때?','아까 기차 봤어?','칙칙폭폭, 멋지더라!'
] as const
const beat=3.6,merry=new Set([1,7,11])
/** Whose turn it is among so many, what he says and how far he is with it; `laugh` for the others. */
export function turnOf(group:number,count:number,seconds:number){
 const t=seconds/beat+group*.45,n=Math.floor(t),word=((n+group*4)%words.length+words.length)%words.length
 return {who:((n%count)+count)%count,word,u:t-n,laugh:merry.has(word)&&t-n>.35}
}
