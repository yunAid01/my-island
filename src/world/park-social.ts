import {parkGoal,parkClear} from './theme-park.ts'

type Point={x:number,z:number}
export const parkHostNames=['조현덕','김호빈','김원식','조다현'] as const
const openings=[
 ['입장권보다 네 웃음이 더 소중해! 오늘 웃을 준비 됐지?','롤러코스터보다 네가 와 준 게 더 짜릿해!','팝콘을 세어 봤는데 자꾸 한 알씩 사라져. 범인은 나야!','오늘의 미션은 길 잃지 않고 간식 찾기야.'],
 ['구름이 솜사탕 같지 않아? 한 입 먹고 싶네.','사진 찍으면 빵처럼 볼을 부풀려 줄게!','여기서 가장 좋은 자리는 친구 옆자리래.','휴식 시간인데 놀기 바빠서 휴식을 못 했어!'],
 ['오늘의 최고 기록: 간식 세 봉지! 게임 기록은 비밀이야.','놀이기구에서 눈 감으면 용기 점수가 두 배야. 아마도!','어떤 게임부터 할까? 우선 가위바위보!','한 바퀴만 더 돌자고 다짐했는데 벌써 네 바퀴째야.'],
 ['오늘 실험: 웃으면 놀이공원 시계가 빨라질까?','저 구름을 타면 안전벨트를 어디에 매야 할까?','비밀 작전 시작! 친구를 웃게 하기!','꾸버랜드에서 제일 빠른 건 간식 냄새를 맡은 발걸음이래.']
] as const
export const parkQuestions=['안녕!','장난 하나 해 줘','어디서 놀까?'] as const
const answers=[
 ['반가워! 오늘 행복한 장면 하나 더 추가!','짜잔! 보이지 않는 풍선을 너에게 줄게. 놓치지 마!','먼저 범퍼카? 웃고 나면 간식 수레도 가자!'],
 ['같이 와 줘서 고마워!','내 모자를 찾고 있었어. 앗, 머리 위에 있었네!','보드게임 하고 따뜻한 차 한 잔 어때?'],
 ['안녕! 이 판은 잠시 쉬어야겠어.','가위바위보! 나는 몰래 두 손을 내밀었어. 반칙이지?','별빛 롤러코스터랑 범퍼카 추천!'],
 ['안녕! 웃음 실험에 자원해 줘서 고마워.','두 눈 감고 세어 봐! 하나, 둘, 간식!','달빛 찻잔에서 빙글빙글 돌며 새로운 발명품 생각하자!']
] as const
export function parkGreeting(i:number,visit:number){return openings[i%4]![visit%4]!}
export function parkReply(i:number,choice:number,visit:number){const text=answers[i%4]![choice%3]!;return text+(['',' 다음에 또 놀러 와!',' 하하, 정말 재밌네.'][visit%3]??'')}
export function nearParkHost(p:Point,hosts:readonly Point[],radius=2.35){
 let index=-1,best=radius
 hosts.forEach((h,i)=>{const d=Math.hypot(h.x-p.x,h.z-p.z);if(d<best){best=d;index=i}})
 return index
}
export const parkAttendants=[0,1,2,3,4,8,10,11,12,13,15].map(site=>{
 const g=parkGoal(site)
 const offsets=[[1.35,0],[-1.35,0],[0,1.55],[1.5,1.5],[-1.5,1.5]]
 const p=offsets.map(([x,z])=>({x:g.x+x!,z:g.z+z!})).find(p=>parkClear(p.x,p.z))??g
 return {...p,site}
})
export function nearParkAttendant(p:Point){const i=nearParkHost(p,parkAttendants,2.15);return parkAttendants[i]}
