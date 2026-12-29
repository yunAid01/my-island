import type {Goal,Quest} from './quest-list.ts'
const g=(does:Goal['do'],n:number,text:string,id?:string,at?:readonly [number,number]):Goal=>({do:does,n,text,...(id?{id}:{}),...(at?{at}:{})})

// A second round of errands: ponds, tackle, jackets and the newer monsters.
export const moreQuests:readonly Quest[]=[
 {id:'pond-map',isle:'dankook',from:'park-pup',name:'연못마다 다른 친구',ask:'이 섬에는 연못이 여러 개래. 연못마다 사는 물고기가 다르다는 거 알아?|아무 연못에서나 다섯 마리만 만나고 와서 이야기해 줘.',done:'이야기만 들어도 물소리가 나는 것 같아. 고마워.',goals:[g('fish',5,'단국섬에서 물고기 잡기',undefined,[215,110])],miles:180},
 {id:'rare-pond',isle:'dankook',from:'park-pup',after:'pond-map',name:'희귀한 비늘 하나',ask:'물속에서 뭔가 반짝했어. 분명히 봤어!|희귀한 물고기를 두 마리만 낚아 봐. 기념품점 미끼를 쓰면 더 잘 온대.',done:'와, 진짜였어! 이 과잠은 연못 색이야. 너한테 어울릴 것 같아서.',goals:[g('rare',2,'희귀한 물고기 낚기',undefined,[215,110])],miles:320,gift:{kind:'cloth',id:'varsitypond',name:'연못 지킴이 과잠'}},
 {id:'toad-vote',isle:'dankook',from:'hyoseon',name:'학생회장과 면담',ask:'두꺼비 학생회장이 산책로를 다 연못으로 바꾼대!|가서 뿅망치로 똑똑 두드려서 다시 생각해 보라고 해 줘.',done:'공약을 바꿨대! 연못은 지금이 딱 좋다고.',goals:[g('boss',1,'두꺼비 학생회장 설득하기','toad',[186,84])],miles:380},
 {id:'print-help',isle:'dankook',from:'kang',name:'제출 오 분 전',ask:'큰일 났어. 도서관 프린터들이 종이를 물고 안 놔줘.|세 대만 톡톡 두드려서 달래 줄래?',done:'나왔다, 내 과제! 표지가 좀 구겨졌지만 괜찮아.',goals:[g('foe',3,'종이 걸린 프린터 고치기','printer',[-40,150])],miles:170},
 {id:'wake-up',isle:'dankook',from:'seoyeon',after:'campus-dash',name:'일어나, 아침이야',ask:'졸음 베개들이 사람들을 다 재우고 있어!|네 개만 털어서 햇볕에 널어 주자.',done:'폭신폭신, 햇볕 냄새! 이제 다들 일어났어.',goals:[g('foe',4,'졸음 베개 털기','pillow',[-187,240])],miles:150},
 {id:'new-look',isle:'dankook',from:'yejin',name:'오늘의 과잠',ask:'여기 과잠 색이 엄청 많아! 학과마다 다르대.|기념품점에서 마음에 드는 걸 하나 골라 봐. 무엇이든 좋아.',done:'그거 고를 줄 알았어. 나도 하나 사야지!',goals:[g('buy',1,'기념품점에서 물건 사기',undefined,[-22,106])],miles:160},
 {id:'cone-home',isle:'future-city',from:'market',name:'고깔 돌려보내기',ask:'고깔들이 자리를 떠나서 길이 뒤죽박죽이에요.|네 개만 톡톡 두드려서 제자리로 보내 주세요.',done:'차들이 다시 줄을 섰어요. 고마워요!',goals:[g('foe',4,'떠돌이 고깔 돌려보내기','cone',[92,40])],miles:160},
 {id:'claw-doll',isle:'future-city',from:'seaside',name:'안 뽑힌 인형',ask:'뽑기 기계들이 삐쳤어요. 아무도 인형을 못 뽑았거든요.|세 대만 달래 주면 인형들이 나올지도 몰라요.',done:'인형들이 밖에 나왔어요! 바다를 처음 본대요.',goals:[g('foe',3,'삐친 뽑기 기계 달래기','claw',[92,16])],miles:190},
 {id:'last-bus',isle:'future-city',from:'station',after:'bus-tour',name:'막차의 종점',ask:'종점을 잃어버린 버스가 밤마다 광장을 돈답니다.|톡톡 두드려서 이제 쉬어도 된다고 알려 주세요.',done:'띠리리, 마지막 운행 종료. 수고했어요, 막차도, 당신도.',goals:[g('boss',1,'막차 대왕 쉬게 하기','lastbus',[70,-14])],miles:420},
 {id:'harbor-rare',isle:'future-city',from:'seaside',after:'harbor-legend',name:'등대 일지 이어 쓰기',ask:'일지에 빈 쪽이 세 장 남았어요.|희귀한 물고기 세 마리로 채워 줄래요? 백화점 야광 미끼가 도움이 될 거예요.',done:'일지가 꽉 찼어요. 첫 장에 이름을 적어 둘게요.',goals:[g('rare',3,'희귀한 물고기 낚기',undefined,[-450,-34])],miles:420}
]
