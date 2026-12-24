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
export type ParkMood='greet'|'joke'|'laugh'|'surprised'
const extraOpenings=[
 ['간식을 사러 나왔는데 벌써 세 번 웃었어. 오늘 촬영 대성공!','우리끼리만 알자. 팝콘 통 밑에 한 봉지 숨겨 뒀어!','우와! 네가 먼저 찾아왔네. 내가 숨바꼭질에서 진 건가?','하하, 회전목마에 간식도 태워 보려다가 참았어.'],
 ['오늘은 토스트 모자 대신 솜사탕 모자를 써 볼까?','네 옆에 서니 사진에 빵 한 조각만 더하면 되겠다!','앗, 의자에 놓은 식빵이 쿠션인 줄 알았어.','쉬어 가. 파도 소리 듣기 대회라면 우리 둘 다 우승이야!'],
 ['놀이기구 타기 전에 한 판! 게임기가 없으니 돌멩이로 하자.','매운맛 간식은 어디에 있지? 아, 다현이가 또 숨겼네!','헉, 벌써 밤이야? 이 판만 한다고 했는데!','하하, 범퍼카에서 내가 운전하면 다현이가 꼭 웃더라.'],
 ['반가워! 오늘의 과학 실험은 솜사탕이 구름보다 푹신한가야.','친구 웃음 측정기 만들었어. 지금부터 웃으면 점수 올라가!','앗, 실험 시작하기 전에 피크닉 간식이 사라졌어!','메롱! 오늘은 모두가 실험실 소장인 날이야.']
] as const
const extraReplies=[
 [['너랑 오니까 오늘 영상 제목은 행복한 하루야!','하하, 입장하자마자 웃음이 나오는 곳이지!'],['닭다리 들고 숨바꼭질하자. 냄새 때문에 바로 들킬걸?','앗, 풍선이 모자에 붙었어!'],['포토부스에서 최고로 익살스러운 표정을 찍자!','따뜻한 간식 먹고 찻잔도 타 볼까?']],
 [['어서 와, 오늘도 따뜻한 빵처럼 포근하게 놀자!','하하, 사진 속 표정이 벌써 기대돼!'],['짜잔! 식빵인 척하고 있었어. 들켰네!','헉, 소풍 바구니에 쿠션을 넣었어!'],['보드게임 한 판 하고 우리 잠깐 쉬어 갈까?','포토부스에서 빵 모양 볼을 자랑하자!']],
 [['반가워! 오늘은 게임 말고 같이 산책부터!','하하, 놀이공원 자체가 거대한 게임 맵이네.'],['보스 등장! 아, 저건 팝콘 수레였네.','내가 기습 공격! 아니야, 그냥 하이파이브!'],['별빛 열차 타고 느긋하게 한 바퀴 돌아보자.','친구랑 카드 게임 한 판 어때?']],
 [['오늘의 실험 파트너가 왔군! 환영해!','하하, 웃으면 실험 성공이야.'],['짜잔! 내 손에 보이지 않는 아이스크림이 있어!','메롱! 놀랐지? 사실 네가 웃는 게 목표였어.'],['귀신의 집에서 용기 실험 할래?','카드 게임방에서 두뇌 실험 해 보자!']]
] as const
type PickedLine={text:string,mood:ParkMood,index:number}
function chooseLine(pool:readonly {text:string,mood:ParkMood}[],roll:number,lastIndex?:number):PickedLine{
 const skip=Number.isInteger(lastIndex)&&lastIndex!>=0&&lastIndex!<pool.length&&pool.length>1
 const slots=pool.length-Number(skip)
 let index=Math.min(slots-1,Math.floor(Math.max(0,Math.min(1,Number.isFinite(roll)?roll:0))*slots))
 if(skip&&index>=lastIndex!)index++
 return {...pool[index]!,index}
}
export function pickParkGreeting(i:number,roll:number,lastIndex?:number){
 const row=((i%4)+4)%4,moods:ParkMood[]=['greet','greet','joke','joke','greet','joke','surprised','laugh']
 const lines=[...openings[row]!,...extraOpenings[row]!].map((text,index)=>({text,mood:moods[index]!}))
 return chooseLine(lines,roll,lastIndex)
}
export function pickParkReply(i:number,choice:number,roll:number,lastIndex?:number){
 const row=((i%4)+4)%4,column=((choice%3)+3)%3
 const moods:ParkMood[][]=[['greet','greet','laugh'],['joke','joke','surprised'],['greet','greet','greet']]
 const lines=[answers[row]![column]!,...extraReplies[row]![column]!].map((text,index)=>({text,mood:moods[column]![index]!}))
 return chooseLine(lines,roll,lastIndex)
}
export const parkHostRoutes:readonly (readonly (readonly [number,number])[])[]=[
 [[-2.34,12.32],[-7.47,10.27],[-7.29,3.06],[-2.01,3.31],[-1.58,7.52]],
 [[1.98,11.96],[1.75,5.58],[3.24,6.39],[7.66,7.51],[7.77,12.76]],
 [[25.45,3.58],[25.01,-5.57],[28.52,-7.11],[31.19,5.01],[26.32,8.77]],
 [[23.15,3.58],[23.1,-5.57],[23.4,-7.11],[23.45,5.01],[23.2,8.77]]
]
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
