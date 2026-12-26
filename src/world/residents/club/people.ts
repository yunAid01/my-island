import type {FriendResident} from '../roster/friend-residents.ts'

// DKRC's vice-chairman, chairman and 서연, as their shirts say. Like 진주 they live
// by the shared clock alone, so no save or message ever mentions them.
export type ClubId='taeyoung'|'beomjin'|'seoyeon'
export type CoupleId='jiwon'|'yejin'
export type NewcomerId=ClubId|CoupleId|'jinju'
export const club:Record<NewcomerId,FriendResident>={
 jinju:{id:'jinju',name:'진주',bio:'능청스럽고 당당한 ENTP 언니',treats:['쿠키는 반반이지. 큰 쪽은 언니 거!','짠! 차도 건배하면서 마시는 거야.'],stories:[
  ['어머, 언니 집까지 찾아왔어?','잘 왔어. 앉아, 안 앉으면 청소 시킨다?'],['이 잔들? 다 사연이 있지.','하나 고르면 이야기 하나. 공짜는 아니고 웃어 줘야 해.'],['여기가 언니 작전실이야.','오늘의 작전은… 맛있는 거 먹고 푹 쉬기!']]},
 taeyoung:{id:'taeyoung',name:'태영',bio:'눈 감고도 달리는 느긋한 DKRC 부회장',treats:['음… 쿠키는 달리기 전 연료지.','차 한 잔 하니까 더 졸리네. 좋다.'],stories:[
  ['어, 왔어? 자던 거 아니야. 눈이 원래 이래.','편하게 있어. 우리 집은 서두르면 벌칙이야.'],['완주 메달보다 완주하고 먹은 국밥이 더 기억나.','그래서 메달 옆에 숟가락도 걸어 뒀지.'],['부회장이 하는 일? 회장이 뛰쳐나가면 뒤에서 물 챙기기.','제일 중요한 일이야. 진짜로.']]},
 beomjin:{id:'beomjin',name:'범진',bio:'선글라스가 트레이드마크인 DKRC 회장',treats:['쿠키? 좋지. 이건 특별 훈련 간식이야.','차도 원샷… 앗 뜨거! 방금 건 못 본 거다.'],stories:[
  ['DKRC 본부에 온 걸 환영한다!','회장실은 여기, 회의실도 여기, 침실도 여기야.'],['이 선글라스는 말이야, 눈부셔서 쓰는 게 아니야.','내가 눈부셔서 남들 쓰라고 있는 거지.'],['다음 코스는 광산에서 바다까지다.','힘들면 걸어도 돼. 대신 표정은 이긴 표정으로!']]},
 seoyeon:{id:'seoyeon',name:'서연',bio:'긴 머리 휘날리며 달리는 DKRC 멤버',treats:['쿠키 맛있다! 하트 모양이면 더 맛있었을걸?','차 향기 좋다! 머리카락 빠지지 않게 귀 뒤로 쏙.'],stories:[
  ['왔어? 신발은 벗고, 기분은 신나게!','내 방에서는 다들 예뻐져서 나가.'],['이 긴 머리, 달릴 때 깃발 같지?','뒤에서 이것만 보고 따라오면 돼.'],['범진이는 앞에서 뛰고 태영이는 뒤에서 자고.','그 사이를 지키는 사람이 바로 나야.']]},
 jiwon:{id:'jiwon',name:'지원',bio:'낚싯대와 산책을 사랑하는 윤꾸익',treats:['쿠키는 예진이 몫 남겨 두고, 나머지는 우리 거!','따뜻하다. 이거 마시고 낚시하러 갈래?'],stories:[
  ['어서 와! 신발은 아무 데나, 물고기는 저기.','집이 배 같지? 자다가도 바다 가는 꿈을 꿔.'],['저 액자는 놓친 물고기 자리야. 비어 있지?','크기는… 음, 벽보다 컸다고만 해 둘게.'],['옆집이 예진이네라 좋은 점?','저녁 메뉴 회의가 창문으로 가능해.']]},
 yejin:{id:'yejin',name:'예진',bio:'섬 친구들을 모두 그린 박꾸익',treats:['쿠키 모양 예쁘다! 먹기 전에 그려 놔야지.','차는 천천히. 물감 컵이랑 헷갈리지 말고!'],stories:[
  ['내 작업실에 온 걸 환영해!','앉아 봐. 지금 표정 그대로 삼 분만!'],['여기 있는 얼굴들 다 우리 섬 사람들이야.','그리다 보면 다 조금씩 귀여워져. 이상하지?'],['하늘은 파란색만 쓰는 줄 알지?','분홍도 넣고 노랑도 넣어야 진짜 우리 하늘이야.']]}
}
