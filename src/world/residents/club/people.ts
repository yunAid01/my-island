import type {FriendResident} from '../roster/friend-residents.ts'

// DKRC's vice-chairman and chairman, as their shirts say. Like 진주 they live
// by the shared clock alone, so no save or message ever mentions them.
export type ClubId='taeyoung'|'beomjin'
export type NewcomerId=ClubId|'jinju'
export const club:Record<NewcomerId,FriendResident>={
 jinju:{id:'jinju',name:'진주',bio:'능청스럽고 당당한 ENTP 언니',treats:['쿠키는 반반이지. 큰 쪽은 언니 거!','짠! 차도 건배하면서 마시는 거야.'],stories:[
  ['어머, 언니 집까지 찾아왔어?','잘 왔어. 앉아, 안 앉으면 청소 시킨다?'],['이 잔들? 다 사연이 있지.','하나 고르면 이야기 하나. 공짜는 아니고 웃어 줘야 해.'],['여기가 언니 작전실이야.','오늘의 작전은… 맛있는 거 먹고 푹 쉬기!']]},
 taeyoung:{id:'taeyoung',name:'태영',bio:'눈 감고도 달리는 느긋한 DKRC 부회장',treats:['음… 쿠키는 달리기 전 연료지.','차 한 잔 하니까 더 졸리네. 좋다.'],stories:[
  ['어, 왔어? 자던 거 아니야. 눈이 원래 이래.','편하게 있어. 우리 집은 서두르면 벌칙이야.'],['완주 메달보다 완주하고 먹은 국밥이 더 기억나.','그래서 메달 옆에 숟가락도 걸어 뒀지.'],['부회장이 하는 일? 회장이 뛰쳐나가면 뒤에서 물 챙기기.','제일 중요한 일이야. 진짜로.']]},
 beomjin:{id:'beomjin',name:'범진',bio:'선글라스가 트레이드마크인 DKRC 회장',treats:['쿠키? 좋지. 이건 특별 훈련 간식이야.','차도 원샷… 앗 뜨거! 방금 건 못 본 거다.'],stories:[
  ['DKRC 본부에 온 걸 환영한다!','회장실은 여기, 회의실도 여기, 침실도 여기야.'],['이 선글라스는 말이야, 눈부셔서 쓰는 게 아니야.','내가 눈부셔서 남들 쓰라고 있는 거지.'],['다음 코스는 광산에서 바다까지다.','힘들면 걸어도 돼. 대신 표정은 이긴 표정으로!']]}
}
