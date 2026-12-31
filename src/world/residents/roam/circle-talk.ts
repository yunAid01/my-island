import {dice} from './cast.ts'
import {kindOf} from './spots.ts'
import type {PlaceId} from './cast.ts'
import type {PlaceKind} from './places.ts'

// Little conversations for whoever happens to stand together. A line belongs
// to a turn in the circle, not to a person, because anybody may be there.
type Line=readonly [turn:number,text:string]
const stories:Record<PlaceKind|'soak'|'any',readonly (readonly Line[])[]>={
 soak:[
  [[0,'으아아, 따뜻해. 발끝부터 녹는다.'],[1,'그 소리 온천 끝까지 들렸어.'],[0,'좋아서 그래, 좋아서.'],[2,'나가면 식혜 내기 하자!']],
  [[0,'여기까지 걸어온 보람이 있네.'],[1,'돌아갈 때도 걸어야 하는 건 알지?'],[0,'그건 이따가 생각할래.'],[2,'우리 그냥 조금만 더 있자.']],
  [[0,'머리에 수건 올리면 왜 안 떨어질까?'],[1,'움직이면 떨어져. 가만히 있어 봐.'],[0,'…앗.'],[1,'거봐.']]],
 green:[
  [[0,'여기 풀밭 폭신폭신하다.'],[1,'신발 벗어도 돼?'],[0,'나는 벌써 벗었지.'],[2,'그럼 나도!']],
  [[0,'오늘 어디까지 걸을까?'],[1,'다리가 됐다고 할 때까지.'],[0,'내 다리는 벌써 됐다는데?'],[2,'그럼 여기서 춤추고 가자.']],
  [[0,'도토리 하나 주웠다!'],[1,'그거 다람쥐 거 아니야?'],[0,'…조용히 돌려놓고 올게.'],[2,'다람쥐가 보고 있어.']]],
 water:[
  [[0,'방금 큰 물고기 봤어. 이만했어!'],[1,'아까는 요만했다며.'],[0,'이야기하는 동안 컸나 봐.'],[2,'내일은 고래 되겠네.']],
  [[0,'물수제비 몇 번 튀겨?'],[1,'나는 세 번!'],[0,'나는 한 번. 퐁당.'],[2,'그건 그냥 던진 거야.']]],
 view:[
  [[0,'와, 여기 바람 진짜 좋다.'],[1,'사진 찍자! 하나, 둘…'],[0,'잠깐, 눈 감았어.'],[2,'매번 감는 것도 재주야.']],
  [[0,'저기 우리 집 보인다!'],[1,'어디? 저 지붕?'],[0,'아니, 그 옆에 조그만 거.'],[2,'여기서 보니까 더 귀엽네.']]],
 square:[
  [[0,'어? 여기서 만나네!'],[1,'나 산책하다가 길을 좀 많이 걸었어.'],[0,'그럼 같이 가자. 나도 정한 데 없어.'],[2,'나도 끼워 줘!']],
  [[0,'너 지금 뭐 먹고 왔지?'],[1,'아니? 아무것도?'],[0,'입가에 설탕 묻었어.'],[2,'나도 하나만 사 줘!']],
  [[0,'기차 소리 들려?'],[1,'응. 저 소리 들으면 어디 가고 싶어져.'],[0,'그럼 다음엔 다 같이 타자.'],[2,'창가 자리는 내 거!']]],
 any:[
  [[0,'오늘은 어디로 갈지 동전으로 정했어.'],[1,'앞면이면?'],[0,'앞면이면 너 따라가기.'],[1,'뒷면이면?'],[0,'너 데려가기!']],
  [[0,'아까 그 얘기 계속해 봐.'],[1,'어디까지 했더라?'],[0,'곰이 문을 두드린 데까지.'],[1,'아, 그 곰이 글쎄 길을 묻더라고.']],
  [[0,'우리 다음엔 달려서 갈까?'],[1,'걸어서 가고 달렸다고 하자.'],[2,'나는 그 의견에 찬성.'],[0,'둘 다 회장님한테 이른다?']]]
}
/** What a circle of `n` is talking about at this place; it changes every five minutes. */
export function circleStory(place:PlaceId,n:number,seconds:number):readonly {who:number,text:string}[]{
 const seed=place+'/'+Math.floor(seconds/300),kind=dice(seed)<.72?kindOf(place):'any',all=stories[kind],story=all[Math.floor(dice(seed+'/story')*all.length)]!
 return story.filter(([turn])=>turn<n).map(([who,text])=>({who,text}))
}
type Mood='soak'|'run'|'walk'
const own:Record<string,Partial<Record<Mood,string>>>={
 beomjin:{soak:'달린 다음엔 온천! DKRC 공식 코스야.|회장이 정했으니까 맞아.',run:'오늘은 아래쪽 섬 한 바퀴!|구경하지 말고 같이 뛰어!'},
 taeyoung:{soak:'여기 누가 만들었지..... 상 줘야 해.|나 오늘 안 나갈래.',run:'나.... 지금..... 뛰는 거야.|걷는 거 아니야.'},
 seoyeon:{soak:'머리 안 젖게 올렸지!|볼 빨개진 것도 예쁘지?',run:'호흡 좋고, 바람 좋고!|너도 옆에 붙어!'},
 jinju:{soak:'언니가 물 온도 봐 놨어.|들어와, 딱 좋아.',run:'나는 응원 담당인데 왜 뛰고 있냐고?|나도 그게 궁금해.'},
 jiwon:{soak:'낚싯대 말고 나를 물에 담갔어.|오늘은 내가 물고기 할래.',run:'잠깐 뛰는 중이야!|예진이가 먼저 뛰었어.'},
 yejin:{soak:'온천에서 보는 하늘, 꼭 그림 같아.|손가락 쪼글쪼글해질 때까지 있을 거야.',run:'달리니까 풍경이 물감처럼 번져!|같이 뛸래?'}
}
export function moodLines(id:string,pose:{kind:string,sit?:boolean|undefined,place:string}):readonly string[]{
 const line=own[id]?.[pose.sit?'soak':pose.kind==='run'?'run':'walk']
 return line?line.split('|'):[]
}
