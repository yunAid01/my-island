import {wingDoor} from '../halls/own-rooms.ts'
import {insects} from '../nature/insects.ts'
import type {Interior,Stand} from '../shops/shop-interiors.ts'
import type {Animal,LateAnimal} from '../pets/animal-kinds.ts'

// The two houses behind the plaza. Each stand is a small world of its own, and
// each corner has somebody of its own to talk to.
export type Helper={id:string,animal:Animal|LateAnimal,name:string,x:number,z:number,turn:number,hat:'straw'|'flowers'|'lamp'|'cap'|'leaf',talk:readonly string[]}
export const gardenHelpers:readonly Helper[]=[
 {id:'who0',animal:'mole',name:'흙손이',x:-8,z:5.2,turn:.5,hat:'cap',talk:['사막 모래는 사실 내가 밤새 체에 쳤어.','선인장 물은 한 달에 한 번! 나는 매일 마시지만.','땅속에서 보면 뿌리들도 다 표정이 있어.']},
 {id:'who1',animal:'penguin',name:'퐁당이',x:8,z:5.2,turn:-.5,hat:'leaf',talk:['연잎 위에 앉아 봤는데… 비밀이야. 가라앉았어.','연못물 온도는 내 발로 재. 오늘도 합격!','연꽃 피는 소리 들어 본 적 있어? 톡, 해.']},
 {id:'who2',animal:'owl',name:'달부리',x:-8,z:-1.4,turn:.5,hat:'lamp',talk:['버섯 불은 내가 켜는 게 아니야. 스스로 켜지지.','낮에는 졸려. 그래도 숫자는 잘 세. 버섯 열 송이!','달맞이꽃이 피면 퇴근 시간이라는 뜻이야.']},
 {id:'who3',animal:'rabbit',name:'향기',x:6.6,z:10.3,turn:-.4,hat:'flowers',talk:['장미는 아침에 맡아야 제일 달콤해.','가시는 내가 하나하나 확인했어. 조심해 줘!','좋아하는 색을 말해 주면 꽃말을 알려 줄게. 분홍은 행복이야.']},
 {id:'who4',animal:'squirrel',name:'알밤이',x:-5.2,z:-12.2,turn:.4,hat:'straw',talk:['여기 과일은 구경만! …나도 겨우 참는 중이야.','바나나는 거꾸로 자라는 거 알았어?','도토리나무도 심자고 매일 건의하고 있어.']}
]
export const insectHelpers:readonly Helper[]=[
 {id:'who0',animal:'badger',name:'영차',x:-1.9,z:7.4,turn:.4,hat:'cap',talk:['장수풍뎅이는 자기 몸의 수십 배를 밀어. 나도 연습 중이야.','통나무 씨름 심판은 나야. 오늘은 무승부!','힘보다 뿔 쓰는 요령이지.']},
 {id:'who1',animal:'mole',name:'굴굴이',x:1.9,z:7.4,turn:-.4,hat:'lamp',talk:['개미집 설계도 보고 배운 게 많아. 환기가 완벽해.','여왕개미 방은 제일 아래야. 쉿!','개미들은 지각을 안 해. 나는… 음.']},
 {id:'who2',animal:'rabbit',name:'나풀이',x:8.1,z:-4.9,turn:-.5,hat:'flowers',talk:['날개 앞에 서 봐! 내가 하나, 둘, 셋 해 줄게.','둘이 나란히 서면 나비 한 쌍이 돼.','나비 날개는 사실 아주 작은 비늘이래.']},
 {id:'who3',animal:'owl',name:'별지기',x:-9.8,z:-12.4,turn:.5,hat:'lamp',talk:['은하제비나비는 별이 많은 날 더 푸르러.','이 방 불은 일부러 어둡게 해 뒀어.','반짝이는 건 반딧불, 깜빡이는 건 나야.']},
 {id:'who4',animal:'hedgehog',name:'따끔이',x:-8.1,z:-4.9,turn:.5,hat:'leaf',talk:['나뭇잎벌레 몇 마리 찾았어? 나는 세 마리!','가시 때문에 거미줄 청소는 못 맡아.','가만히 있으면 안 보여. 숨바꼭질 최강자들이지.']}
]
const seat=({id,name,x,z}:Helper):Stand=>({id,label:name+'에게 말 걸기',x,z,w:.42,d:.4})
const spot=(id:string,label:string,x:number,z:number,w:number,d:number):Stand=>({id,label,x,z,w,d})
export const gardenRoom:Interior={name:'꾸익 식물원',keeper:'새순이',x:15,z:16,stands:[
 spot('keeper','새순이에게 식물 이야기 듣기',-10.6,12.7,1.75,.9),spot('rose','장미 계단 향기 맡기',10.2,12.4,2.4,1.25),
 spot('desert','사막 정원 구경하기',-11.8,6.6,2.45,1.95),spot('pond','연꽃 연못 들여다보기',11.8,6.6,2.45,1.95),
 spot('moon','달빛 버섯 정원 보기',-11.8,0,2.45,1.9),spot('orchid','난초 정원 보기',11.8,0,2.45,1.9),
 spot('alpine','눈꽃 고산 정원 보기',-11.8,-6.6,2.45,1.9),spot('hydrangea','수국 언덕 보기',11.8,-6.6,2.45,1.9),
 spot('sun','해바라기 언덕 보기',-4.3,7.4,2.2,1.35),spot('tulip','튤립 들판 보기',4.3,7.4,2.2,1.35),
 spot('fountain','꽃 분수에 소원 빌기',0,.2,2.3,2.3),
 spot('topiary','꾸익이 토피어리 쓰다듬기',-4.6,-6.4,1.75,1.25),spot('maple','단풍 연못 정원 보기',4.6,-6.4,2.1,1.35),
 spot('fruit','과일나무 정원 보기',-9.4,-13.9,3.1,1.35),spot('snap','벌레잡이 식물 정원 보기',9.4,-13.9,3.1,1.35),spot('fall','열대 우림과 폭포 보기',0,-14.4,2.3,1.15),
 spot('wing','나의 온실로 가기',wingDoor.x,wingDoor.z,.26,.85),
 ...gardenHelpers.map(seat)]}
const cases=[[-11.7,6.6],[11.7,6.6],[-11.7,-.2],[11.7,-.2],[-5.6,-13.8],[5.6,-13.8]] as const
export const insectRoom:Interior={name:'꾸익 곤충원',keeper:'퐁이',x:15,z:16,stands:[
 spot('keeper','퐁이에게 곤충 맡기기',-10.6,12.7,1.75,.9),spot('caterpillar','애벌레 기차 쓰다듬기',10,12.7,2.7,.85),
 ...cases.map(([x,z],i)=>spot('case'+i,insects[i]!.name+' 방 보기',x,z,i<4?2.6:2.9,i<4?1.8:1.4)),
 spot('beetle','장수풍뎅이 씨름장 보기',-4.6,6.4,2.1,1.4),spot('ants','개미집 속 들여다보기',4.6,6.4,2.1,.75),
 spot('bloom','나비 꽃탑 살펴보기',0,-.4,1.5,1.5),
 spot('hidden','숨은 곤충 찾기',-11.7,-7,2.5,1.4),spot('wings','나비 날개 앞에 서기',11.7,-7.4,2.5,.7),
 spot('wing','나의 곤충관으로 가기',wingDoor.x,wingDoor.z,.26,.85),
 spot('cocoon','번데기 방 들여다보기',-4.6,-6.8,2,1.2),spot('web','이슬 거미줄 보기',4.6,-6.8,2,1.2),
 ...insectHelpers.map(seat)]}
const looks:Record<string,readonly string[]>={
 rose:['맨 윗단은 살구빛, 아랫단은 진한 빨강! 향기도 단마다 달라요.','꽃잎에 물방울이 맺혀 있어요. 향기가 아침마다 물을 준대요.','노란 장미의 꽃말은 우정이래요.'],
 desert:['키 큰 기둥 선인장이 두 팔을 들고 만세 중이에요.','둥근 금호선인장은 앉으면 안 돼요. 정말로요.','선인장도 꽃이 펴요. 일 년에 딱 며칠, 분홍색으로요!'],
 pond:['커다란 빅토리아 연잎! 아기 돼지 한 마리쯤은 거뜬히 태운대요.','연꽃은 아침에 활짝 피고 오후엔 살며시 오므려요.','연잎 위 물방울이 구슬처럼 또르르 굴러가요.'],
 moon:['어두울수록 버섯 갓이 푸르게 빛나요.','달맞이꽃이 살며시 벌어졌어요. 쉿, 자는 버섯도 있어요.','이끼는 만지면 폭신폭신! 꾸익섬 북쪽 숲에서 왔대요.'],
 orchid:['나비처럼 생긴 난초예요. 바람이 불면 날아갈 것 같아요.','공중에 매달린 난초는 흙 없이 뿌리로 물을 마셔요.','보라, 분홍, 노랑… 같은 색이 하나도 없네요.'],
 fall:['폭포 옆 큰 잎에 구멍이 뽕뽕! 몬스테라예요.','물안개가 시원해요. 야자나무가 제일 좋아하는 자리래요.','커다란 빨간 꽃은 향기 말고… 음, 멀리서만 봐요!'],
 fruit:['바나나 한 송이에 손가락이 몇 개일까요? 세어 보기!','레몬 향이 솔솔. 노란 것만 따라고 했어요.','파인애플은 나무가 아니라 풀에서 자란대요!'],
 snap:['파리지옥이 입을 쩝쩝! 손가락은 넣지 마세요.','벌레잡이통풀은 달콤한 물을 담아 두고 기다려요.','끈끈이주걱의 물방울은 이슬이 아니라 끈끈이래요.'],
 sun:['해바라기가 모두 같은 쪽을 보고 있어요.','라벤더 향에 마음이 말랑말랑해져요.','해바라기씨는 알밤이가 예약해 두었대요.'],
 tulip:['빨강, 노랑, 분홍, 보라! 줄무늬 이불 같아요.','풍차가 빙글빙글. 바람이 없어도 도는 건 비밀이래요.','튤립은 꺾은 뒤에도 조금씩 키가 커요.'],
 fountain:['퐁! 동전 대신 꽃잎을 띄우고 소원을 빌었어요.','물줄기가 햇빛을 받아 무지개색으로 반짝여요.','분수 가운데 황금 새싹은 식물원의 첫 싹을 본뜬 거래요.'],
 alpine:['에델바이스예요! 구름보다 높은 곳에서 핀대요.','여기만 눈이 녹지 않아요. 새순이의 특별한 냉장고 덕분이래요.','작아 보여도 바위틈에서 백 년을 산 소나무예요.'],
 hydrangea:['흙에 따라 수국 색이 달라져요. 파랑은 새콤한 흙!','비 오는 날 제일 예쁜 꽃이래요.','꽃 한 송이처럼 보여도 작은 꽃이 수십 송이 모였어요.'],
 maple:['단풍잎이 물 위에 사뿐히 내려앉았어요.','빨간 다리 밑으로 비단잉어가 지나가요.','모래 위 물결무늬는 매일 아침 갈퀴로 그린대요.'],
 topiary:['꾸익! 나뭇잎으로 다듬은 돼지예요. 코가 특히 푹신해요.','새순이가 가위로 사흘이나 다듬었대요.','아기 돼지 둘도 뒤따라가고 있어요.'],
 caterpillar:['꼬물꼬물! 애벌레 기차가 간지럽다고 몸을 흔들어요.','다리가 몇 개인지 세다가 또 놓쳤어요.','언젠가 커다란 나비가 되면 하늘을 나는 기차가 될까요?'],
 bloom:['꽃탑에 나비들이 쉬고 있어요. 날개를 접었다 폈다, 숨 쉬는 것 같아요.','꿀이 가득한 꽃만 골라 심었대요.','나비는 발로 맛을 본대요. 신기하죠?'],
 beetle:['장수풍뎅이와 사슴벌레가 통나무 위에서 으랏차차!','참나무 수액 젤리를 걸고 겨루는 중이래요.','뿔이 반짝반짝. 시합 전에 꼭 닦는대요.'],
 ants:['굴마다 하는 일이 달라요. 창고, 육아방, 여왕님 방!','개미 한 마리가 자기보다 큰 과자를 나르고 있어요.','맨 아래 방의 왕관 보이나요? 여왕개미예요.'],
 hidden:['나뭇가지인 줄 알았는데 대벌레였어요!','나뭇잎벌레가 진짜 잎처럼 살랑살랑 흔들려요.','하나, 둘… 아직 한 마리 더 숨어 있대요.'],
 wings:['찰칵! 등에 커다란 나비 날개가 돋았어요.','둘이 나란히 서면 나비 한 쌍 완성!','스테인드글라스 날개가 햇빛에 반짝여요.'],
 cocoon:['초록 번데기가 살짝 흔들렸어요. 곧 나올 건가 봐요!','애벌레, 번데기, 나비. 순서대로 걸려 있어요.','금빛 점이 박힌 번데기는 왕나비 거래요.'],
 web:['거미줄에 이슬이 조롱조롱. 유리구슬 목걸이 같아요.','거미는 곤충이 아니라 손님이래요. 다리가 여덟 개니까요!','매일 밤 새로 짜는 레이스예요.']
}
const visits=new Map<string,number>()
export function gardenNote(id:string,helpers:readonly Helper[]=[]){
 const who=helpers.find(h=>h.id===id),list=who?.talk??looks[id];if(!list)return
 const key=(who?.name??'')+id,n=visits.get(key)??0;visits.set(key,n+1)
 return (who?who.name+': ':'')+list[n%list.length]!
}
export const gardenTales=['잎이 노래지면 목마른 게 아니라 물을 너무 많이 마신 걸지도 몰라.','꽃한테 말을 걸면 잘 자란대. 나는 매일 자랑을 들려줘!','왼쪽은 사막, 오른쪽은 연못. 몇 걸음이면 세계 여행이야.','저 안쪽 버섯은 밤이 되면 등불보다 밝아.','꽃집에서 산 꽃도 여기 흙에서 시작했어.','제일 오래된 나무는 폭포 옆 야자야. 나보다 형님이지.','눈꽃 정원은 겉옷 챙겨서 가. 진짜 추워!'] as const
export function caseNote(i:number,donated:boolean){
 const bug=insects[i]!
 return donated?bug.name+' · '+bug.note:bug.name+'의 방이에요. '+bug.place+'에서 만나 데려오면 여기서 지낼 수 있어요.'
}
