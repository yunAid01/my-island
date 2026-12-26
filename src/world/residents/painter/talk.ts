import type {View} from './day.ts'
// What 윤슬 says. Each entry is one short talk, a bar between its pages.
export const painterTalk:Record<View|'walk'|'morning'|'sunset'|'night'|'any',readonly string[]>={
 pond:['연못은 하늘을 두 번 그려야 해.|위에 한 번, 물 위에 한 번.','방금 물결이 웃었어. 봤어?|못 봤으면 괜찮아, 여기 그려 뒀거든.','연못에 비친 네 얼굴도 살짝 넣었어.|콩알만 하니까 잘 찾아봐!'],
 market:['보따 마을은 노란색이 제일 먼저 닳아.|전등이랑 웃음소리가 다 노란색이거든.','빵 냄새는 무슨 색일까?|오늘은 살구색으로 정했어.','저기 게임 소리 들리지?|신나는 소리는 점으로 톡톡 찍어.'],
 sea:['바다에 햇빛이 부서지는 걸 윤슬이라고 해.|응, 내 이름이야. 예쁘지?','파도는 가만히 있어 주질 않아.|그래서 매번 새 그림이 돼.','저 배 보여? 저기 점 하나.|다른 섬에서 누가 우리를 그리고 있을지도 몰라.'],
 street:['가게 지붕들은 나란히 서 있는 크레파스 같아.|하나쯤 가져가고 싶다니까.','장 보러 나온 사람들 뒷모습이 좋아.|다들 뭔가 기대하는 어깨잖아.','간판 글씨 그리다가 배가 고파졌어.|꼬치 그림은 위험해.'],
 walk:['지금은 다음 풍경으로 이사 가는 중!|같이 걸을래?','붓은 챙겼고, 물통도 챙겼고…|아, 간식을 안 챙겼네.','걸을 때 본 건 눈 뒤에 넣어 둬.|나중에 꺼내 그리려고.'],
 morning:['아침 빛은 물을 많이 탄 물감 같아.|옅은데 자꾸 보게 돼.','좋은 아침! 첫 붓질은 네가 골라 줘.|파랑? 좋아, 용감한 색이네.'],
 sunset:['쉿, 지금 하늘이 제일 바빠.|십 분 안에 분홍을 다 받아 적어야 해!','노을은 매일 다른 이름을 붙여.|오늘 건 "복숭아 이불".'],
 night:['밤에는 까만색을 안 써.|자세히 보면 전부 짙은 파랑이거든.','별은 그리는 게 아니라 남겨 두는 거야.|종이 하얀 데를 톡톡.'],
 any:['완성한 그림? 음… 아직 하나도 없어.|끝내기엔 섬이 자꾸 예뻐지잖아.','효선이가 내 그림 보고 한참 웃었어.|갈매기가 만두 같대. 맞는 말이야.','혜린이가 모자에 리본을 묶어 줬어.|바람 부는 날에도 안 날아가!','똑같은 파랑은 없어.|네가 서 있는 쪽 파랑이 오늘은 더 따뜻해.','잘 그리는 비결? 오래 보는 거.|좋아하면 오래 보게 되고.','물감이 볼에 묻었다고?|괜찮아, 오늘의 화장이야.','언젠가 여덟 섬을 다 그릴 거야.|첫 장은 벌써 정했어. 여기, 우리 섬.','가만히 있어 봐, 네 그림자 색이 예뻐.|…됐다! 움직여도 돼.']
}
// Prefers what was not told lately, and what fits the hour and the view.
export function painterLines(view:View|'walk',hour:number,told:string[],random=Math.random){
 const time=hour<5||hour>=20?'night':hour<10?'morning':hour>=17?'sunset':undefined
 const pool=[...painterTalk[view],...painterTalk.any,...(time?painterTalk[time]:[])],fresh=pool.filter(l=>!told.includes(l))
 const near=fresh.filter(l=>painterTalk[view].includes(l)||!!time&&painterTalk[time].includes(l)),from=near.length&&random()<.6?near:fresh.length?fresh:pool
 const line=from[Math.floor(random()*from.length)]!
 told.push(line);if(told.length>12)told.shift()
 return line.split('|')
}
