// Each 꾸버랜드 guide has a name and a way of talking. Ride facts (time,
// tickets, rules) are added by the panel after the greeting, so the voice
// never changes what a ride does.
type Voice={name:string,greet:readonly string[],check:string}
const voices:Record<number,Voice>={
 0:{name:'새싹 요원 모모',greet:['저, 저기… 어서 오세요! 제가 지킨 첫 기구예요.','오, 오늘도 와 주셨네요… 안전바부터 같이 확인해요.'],check:'아, 안전바… 딸깍 소리 났죠? 네, 괜찮아요!'},
 1:{name:'자신만만 토토',greet:['어서 와! 이 자리 기구가 공원에서 제일 멋지지?','또 왔네? 역시 보는 눈이 있다니까!'],check:'벨트 체크 끝! 내가 봤으니 완벽해!'},
 2:{name:'꼼꼼이 비비',greet:['안녕하세요. 점검표 12개 항목 모두 확인했습니다.','다시 오셨군요. 오늘 점검도 이상 없음입니다.'],check:'안전장치 잠금, 손잡이 위치, 모두 확인 완료입니다.'},
 3:{name:'수다쟁이 나나',greet:['어머, 그거 알아요? 이 기구 오늘만 백 번 돌았대요!','또 왔네요! 아까 갈매기가 지붕에 앉았다니까요~'],check:'벨트 딸깍! 근데 오늘 하늘 진짜 예쁘지 않아요?'},
 4:{name:'쿵쿵 반장',greet:['좋아, 선수 입장! 들이받는 건 여기서만 허락이야!','왔구나, 챔피언 후보! 오늘은 몇 점 노려?'],check:'벨트 꽉! 핸들 꽉! 출발선 정렬 완료!'},
 8:{name:'기관사 도도',greet:['어서 오십시오, 용감한 승객님! 첫 오르막에서 숨을 크게 쉬십시오.','다시 탑승하시는군요! 오늘 바닷바람은 아주 상쾌합니다.'],check:'어깨 안전바를 하나씩 눌러 보았습니다. 출발 준비 완료!'},
 10:{name:'카운트 별이',greet:['3, 2, 1… 아직 아니에요! 우선 자리에 앉아요!','발사대에 다시 온 걸 환영해요! 꼭대기에서 바다를 봐요!'],check:'발은 내리고 어깨 장치 잠금! 카운트다운 시작!'},
 11:{name:'찻잔 마담 루루',greet:['어머나, 차 한 잔 하기 딱 좋은 날이네요. 천천히 앉으세요.','다시 오셨군요. 오늘은 어느 찻잔이 마음에 드세요?'],check:'무릎 안전바 살포시 내렸어요. 너무 세게 돌리진 마세요~'},
 12:{name:'구름 소년 포포',greet:['바람 타러 왔구나? 손은 체인에, 마음은 하늘에~','또 왔네! 오늘 구름은 솜사탕 맛일 거야.'],check:'벨트랑 체인 다 봤어. 이제 하늘로 둥실~'},
 13:{name:'으스스 집사',greet:['흐흐… 어서 오시게… 유령들이 기다린다네…','또 왔는가… 지난번 유령이 자네를 그리워했다네…'],check:'흐흐… 문은 잘 닫혔다네… 무섭지 않다네, 정말일세…'},
 15:{name:'차장 칙칙',greet:['칙칙폭폭! 별빛 역에 오신 걸 환영합니다~','다시 오셨네요! 오늘도 정시 운행입니다, 칙칙!'],check:'승차권 확인, 문 닫힘 확인! 칙칙폭폭 출발합니다!'},
 16:{name:'사육사 고미',greet:['쉿, 기린이 아침 잎을 먹는 중이에요. 살금살금 구경해요.','또 왔네요! 오늘 코끼리가 물장난을 많이 쳤어요.'],check:'울타리 문 잠금 확인! 먹이는 사육사만 줄 수 있어요.'},
 17:{name:'꽃지기 해바라기',greet:['햇살 가득한 꽃 축제에 어서 오세요! 튤립이 활짝 폈어요.','다시 왔군요! 가운데 큰 튤립 앞이 사진 명당이에요.'],check:'꽃은 눈으로만, 향기는 마음껏! 화단 사이 길로 걸어요.'}
}
const fallback:Voice={name:'꾸버랜드 안전요원',greet:['어서 오세요! 안전하게 즐겨요.','또 오셨네요! 반가워요.'],check:'안전장치 확인 완료!'}
export function guideVoice(site:number):Voice{return voices[site]??fallback}
export function guideSay(site:number,visit:number){
 const v=guideVoice(site),n=v.greet.length
 return v.name+': '+v.greet[((visit%n)+n)%n]!
}
export function guideCheck(site:number){const v=guideVoice(site);return v.name+': '+v.check}
