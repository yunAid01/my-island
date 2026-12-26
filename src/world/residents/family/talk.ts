import type {ClerkId} from './clerks.ts'
// Small talk over the counter: the day's work and a joke. The three are simply
// clerks here. A bar parts the pages of one talk.
export const clerkTalk:Record<ClerkId,readonly string[]>={
 produce:['오늘 감자가 말이야, 하나같이 웃는 얼굴이야.|못 믿겠으면 봐. 여기가 눈이고, 여기가 입이고.','고추가 맵냐고? 나도 몰라.|어제 하나 먹고 아직 말을 아끼는 중이야.',
  '이 벼 좀 봐라, 고개를 푹 숙였지?|잘 익은 거야. 아니면 어제 늦게 잤거나. 허허!','허수아비한테 모자를 빌려줬더니 돌려주질 않네.|나보다 잘 어울려서 달라는 말도 못 했어.',
  '농사는 기다리는 거야.|그래서 내가 라면 물 앞에서는 못 기다려. 다 써 버렸거든.','눈썹? 진하지? 이거 그린 거 아니야.|비 오는 날에도 안 지워져. 확인했어.',
  '비 온다더니 해만 쨍쨍하네.|구름도 가끔은 늦잠을 자나 봐.','호박이 하룻밤 새 이만해졌어!|나도 하룻밤 새 이만해졌는데, 아무도 칭찬을 안 해.'],
 orchard:['복숭아는요, 제일 예쁜 걸 고르면 꼭 옆에 게 더 예뻐요.|그래서 저는 하루 종일 못 골라요. 호호.','귤 하나 더 넣었어요. 쉿, 덤이에요.|덤이 원래 제일 맛있잖아요?',
  '이 화분 예쁘죠? 이름이 순이예요.|물 주면서 이름을 불러 주면 더 잘 커요. 꽃도, 사람도.','사과를 삼각형으로 쌓아 봤어요.|이제 하나 사 가시면… 음, 맨 위에 것만 부탁해요!',
  '과일은 서두르면 떫어요. 마음도 그렇고요.|천천히, 자기 속도로 익으면 돼요.','안경을 닦고 보니까 더 반갑네요!|아까는 감나무인 줄 알고 인사했거든요.',
  '바나나가 어제는 초록, 오늘은 노랑, 내일은 점박이.|저보다 옷을 자주 갈아입어요.','오늘 하루는 어땠어요? 좋았으면 좋은 대로, 힘들었으면 쉬었다 가요.|의자는 공짜예요. 귤은 아니고요!'],
 fish:['고등어가 나를 쳐다보길래 나도 쳐다봤어.|내가 졌어. 걔는 눈을 안 감더라.','생선 이름 외우는 법 알려 줄까?|그냥 다 "신선이"라고 불러. 틀린 적 없어.','표정이 왜 이러냐고? 원래 이래.|이거 지금 되게 신난 얼굴이야.',
  '제일 싱싱한 놈은 따로 빼 놨어.|아니, 안 파는 거야. 정들었어.','오징어가 다리 열 개로 뭐 하는지 알아?|나도 몰라. 근데 바빠 보여.','얼음 위에 손 오래 올리기 대회 하면 내가 일등이야.|상품은 감기였어.',
  '머리 이거 삐친 거 아니야. 스타일이야.|바닷바람이 매일 새로 해 줘.','갈매기가 자꾸 단골인 척해.|한 번도 돈 낸 적 없으면서.']
}
// Never the same talk again until most of the others were told.
export function clerkLines(id:ClerkId,told:string[],random=Math.random){
 const all=clerkTalk[id],fresh=all.filter(l=>!told.includes(l)),from=fresh.length?fresh:all,line=from[Math.floor(random()*from.length)]!
 told.push(line);if(told.length>all.length-2)told.shift()
 return line.split('|')
}
