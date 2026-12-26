import type {ClubScene} from './days.ts'
import type {ClubId} from './people.ts'

// One short talk per line, a bar between its pages.
type Told=Record<ClubScene|'any'|'night'|'move',readonly string[]>
export const clubTalk:Record<ClubId,Told>={
 beomjin:{
  any:['DKRC 회장 범진이다!|사인은 나중에 해 줄게. 지금은 몸 푸는 중이라서.','선글라스 왜 머리에 쓰냐고?|눈에 쓰면 내 눈빛이 안 보이잖아.','부회장 봤어? 태영이 말이야.|또 어디서 자고 있을 텐데… 아니, 눈 감고 있는 거라고 했지.',
   '오늘 컨디션? 최고지!|어제도 최고였고, 내일은 더 최고일 예정.','회원 모집 중이야. 조건은 딱 하나.|나보다 멋있으면 안 돼. 그러니까 전원 합격!','뛰기 싫은 날? 그런 날엔 신발만 신어 봐.|그럼 발이 알아서 회장을 따라오더라고.',
   '내 이빨… 아니, 내 미소 봤지?|한쪽만 올라가는 게 포인트야. 연습 많이 했어.'],
  home:['여기가 DKRC 본부야. 지붕 위 선글라스 보이지?|멀리서도 회장 집인 줄 알라고 올렸어.','출발선은 우리 집 앞이고 결승선도 우리 집 앞이야.|그러니까 어딜 뛰든 결국 놀러 오게 돼 있어.'],
  pond:['연못 한 바퀴, 꽤 좋은 코스야.|물에 비친 회장도 같이 뛰거든. 그쪽은 좀 흐물흐물해.'],
  sea:['바닷바람 맞으면서 숨 고르는 중이야.|멋있어 보이면 정답.'],
  alley:['냄새 좋지? 뛰고 먹는 건 0칼로리야.|회장 권한으로 그렇게 정했어.'],street:['가게 구경도 달리면서 하면 운동이지!'],
  move:['지금 기록 재는 중인데! …괜찮아, 다시 재면 돼.','같이 뛸래? 천천히 갈게.|이게 천천히야.'],
  night:['밤 러닝엔 선글라스가 필수지.|…사실 하나도 안 보여. 손 좀 잡아 줘.']},
 taeyoung:{
  any:['안 자. 눈 뜬 거야, 이게.|봐, 지금은 크게 떴어. 티 안 나?','DKRC 부회장이야. 하는 일은… 음…|회장이 너무 빨리 가면 불러 세우는 거?','급할 거 없어.|섬은 도망 안 가더라고.','범진이가 새벽 다섯 시에 뛰재.|나는 새벽 다섯 시까지 자자고 했지. 협상 중이야.',
   '느리게 뛰면 꽃 이름도 외울 수 있어.|방금 지나온 건… 노란 꽃. 응, 노란 꽃.','배고프면 말해. 주머니에 뭐 있을걸.|…아까 먹었네. 미안.','너도 피곤해 보인다.|이리 와서 같이 눈 감고 있자. 부회장 명령이야.'],
  home:['우리 집 마당 잔디가 제일 푹신해.|직접 다 누워 보고 고른 자리야.','집은 편한 게 최고지.|의자마다 이름도 있어. 앉으면 못 일어나는 순서대로.'],
  pond:['물소리 들으면 잠이 솔솔… 아니, 생각이 솔솔 와.'],
  sea:['파도가 왔다 갔다 하는 거 보고 있으면|나도 왔다 갔다 졸려. 좋은 거야.'],
  alley:['여기 메뉴 다 먹어 봤어.|눈 감고도 맞혀. 어차피 감고 있지만.'],street:['쇼핑은 천천히.|세 바퀴 돌고 처음 본 걸 사면 돼.'],
  move:['산책은 이 정도 속도가 딱 좋아.|달팽이가 추월해도 응원해 주는 속도.'],
  night:['밤이네. 이제 진짜 눈 감아도 되는 시간이야.|잘 자. 나는 이미 반쯤 잤어.']}
}
// Prefers what was not told lately, and what fits the hour and the place.
export function clubLines(id:ClubId,scene:ClubScene|'move',hour:number,told:string[],random=Math.random){
 const talk=clubTalk[id],here=[...talk[scene],...(hour<5||hour>=21?talk.night:[])],all=[...here,...talk.any]
 const fresh=all.filter(l=>!told.includes(l)),near=fresh.filter(l=>here.includes(l)),from=near.length&&random()<.5?near:fresh.length?fresh:all
 const line=from[Math.floor(random()*from.length)]!
 told.push(line);if(told.length>6)told.shift()
 return line.split('|')
}
