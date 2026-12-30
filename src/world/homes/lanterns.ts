import {readTale,chapters,summary} from '../quests/island-tale.ts'
import {validJourney} from './lantern-save.js'
import type {Region} from '../land/terrain.ts'

const goods=['flower','mushroom','fish','sale','wood','craft'] as const
const activities={talk:1,tea:2,cookie:4}
export type Activity=keyof typeof activities
type Event=typeof goods[number]|Activity
export type Journey={step:number,counts:number[],bonds:number[],tale:ReturnType<typeof readTale>}
export const friends=[
 ['hyoseon','효선','차에 꽃잎을 띄워 봤어. 이건 네 몫!','내가 길을 잃으면 네가 내민 찻잔 쪽으로 갈래. 따뜻한 김이 보이거든.'],
 ['hyerin','혜린','시루가 어제부터 네 발소리만 구별해!','이리 와 봐. 시루랑 나랑 발자국으로 그린 네 얼굴이야. 귀엽지?'],
 ['kang','경민','우리 등불엔 무슨 이름을 붙일까?','돌아오는 길이라고 새겼어. 네가 볼 때마다 안심했으면 좋겠어.'],
 ['park-pup','수빈','한 줄만 마저 땋고 같이 가자.','오늘은 나도 쉴래. 너랑 나란히 등불 아래 누워서!'],
 ['min','서영','오늘 레드카펫은 꽃잎으로 깔아 줘!','내 옆자리는 비워 놨어. 여왕의 단 한 명뿐인 짝꿍 자리야.'],
 ['spoon','김원식','매운맛은 안 느껴지는데 이 차는 따뜻하네?','오늘은 저장하고 나왔어. 네가 불 켜는 건 실시간으로 봐야지.'],
 ['peace','조다현','원식이 컵에 고추 그려 놨어. 눈치챌까?','실험 결과 발표! 같이 먹으면 쿠키가 더 맛있다. 표본은 너랑 나!'],
 ['chicken','조현덕','내 다이어트 브이로그, 씹는 소리만 남았어.','네가 웃는 장면은 절대 안 잘라. 오늘 영상의 엔딩이거든.'],
 ['toast','김호빈','따뜻할 때 마셔. 손 시리면 두 손으로 꼭 잡고.','네가 좋아하는 저녁노을을 한 병 담았어. 뚜껑 열면 내일 아침이야.']
] as const
const friendIndex=(id:string)=>friends.findIndex(f=>f[0]===id)
export function readJourney(value:unknown,legacy=readTale(null)):Journey{
 if(validJourney(value))return {...value,tale:readTale(JSON.stringify(value.tale)),counts:[...value.counts],bonds:[...value.bonds]}
 return {step:0,counts:goods.map(()=>0),bonds:friends.map(()=>0),tale:legacy}
}
export function bond(j:Journey,id:string){
 const mask=j.bonds[friendIndex(id)]??0
 return (mask&1)+((mask>>1)&1)+((mask>>2)&1)
}
export function friendLine(j:Journey,id:string){
 const rank=bond(j,id)
 if(rank>=2)return friends[friendIndex(id)]?.[rank===2?2:3]
}
export function record(j:Journey,event:Event,count=1,id=''){
 if(!Number.isSafeInteger(count)||count<=0)return false
 if(Object.hasOwn(activities,event)){
  const i=friendIndex(id)
  if(i<0)return false
  const next=j.bonds[i]!|activities[event as Activity]
  if(j.bonds[i]===next)return false
  j.bonds[i]=next
 }else{
  const i=goods.findIndex(k=>k===event)
  if(i<0||j.counts[i]===9999)return false
  j.counts[i]=Math.min(9999,j.counts[i]!+count)
 }
 return true
}
type Goal={label:string,target:number,get:(j:Journey)=>number}
const goodsGoal=(key:typeof goods[number],label:string,target:number):Goal=>({label,target,get:j=>j.counts[goods.indexOf(key)]!})
const friend=(id:string,target=1):Goal=>({label:friends[friendIndex(id)]![1]+(target>1?' 친밀도':' 만나기'),target,get:j=>bond(j,id)})
function visit(id:typeof chapters[number]['id']):Goal{
 const c=chapters.find(c=>c.id===id)!
 return {label:c.name+'에서 다른 주민 만나기',target:2,get:j=>c.clues.filter(v=>j.tale.heard.includes(v.key)).length}
}
function stage(title:string,lead:string,goals:Goal[],result:string,miles:number){
 return {title,lead,goals,result,miles}
}
export const stages=[
 stage('소금 묻은 초대장','효선의 분홍 우체통에 주소가 번진 편지가 왔어. 시루가 물고 온 봉투 조각은 혜린이 가지고 있대.',[friend('hyoseon'),friend('hyerin')],
 '효선이 조각을 맞추자 작은 배가 나타났어. 혜린이 종이를 햇빛에 비춰 보더니 외쳤지. “여기, 꾸익섬 광장이야!”',30),
 stage('빛을 머금은 꽃잎','혜린이 비어 있는 등갓을 들고 왔어. 꾸익섬에서 꽃과 버섯을 주워 색을 찾아보자.',[goodsGoal('flower','꽃 줍기',3),goodsGoal('mushroom','버섯 줍기',2)],
 '버섯 갓에 맺힌 이슬을 꽃잎에 떨어뜨리자 초대장에 별자리가 번졌어. 위쪽의 별 두 개만 까맣게 비어 있었지.',45),
 stage('잠들지 않는 바람','달나라섬에서 별이 사라진 날, 하늘섬의 풍차도 멈췄어. 두 섬을 오가며 그날 밤의 목소리를 모아 줘.',[visit('moon'),visit('sky')],
 '별이 사라진 게 아니었어. 바람이 꺼진 등대를 지나치느라 구름이 한 자리에 멈춰 있었지. 두 섬의 아이들이 긴 연줄로 구름에 틈을 냈어.',60),
 stage('매운맛 실험실','다현이 생선에 붉은 소스를 발라 원식을 놀리겠대. 낚시로 두 마리를 잡고 둘의 이야기를 들어 봐.',[goodsGoal('fish','물고기 잡기',2),friend('peace'),friend('spoon')],
 '“맵기 난이도 튜토리얼이네?” 원식이 한입 더 베어 물자 다현이 메롱 하며 빈 병을 보였어. “딸기잼이거든!” 병 뒤엔 마른 강 지도가 붙어 있었어.',55),
 stage('강물의 반쪽','모래밭에서 강의 시작을, 밀림에서 그 끝을 찾자. 고장 난 수문을 고치려면 도끼로 목재도 모아야 해.',[visit('desert'),visit('amazon'),goodsGoal('wood','벌목으로 목재 얻기',3)],
 '서로 다른 강인 줄 알았던 두 물줄기가 지도에서 딱 맞아떨어졌어. 새 수문을 올리자 사막의 우물에 연둣빛 새싹이 떠올랐지.',85),
 stage('편집실 앞 작은 장터','현덕이 축제 예고편을 맡고 호빈은 장터를 열었어. 가방에서 꽃이나 버섯, 물고기를 팔아 첫 손님을 맞아 줘.',[friend('chicken'),friend('toast'),goodsGoal('sale','채집물이나 물고기 판매',3)],
 '“간식 먹는 장면을 다 잘랐더니 영상이 3초야!” 호빈이 현덕의 어깨를 토닥였어. “괜찮아. 파도 소리 20분을 넣자.” 그런데 그 소리 속에 종이 울렸어.',75),
 stage('얼음과 불의 합주','용암섬과 얼음섬이 같은 노래를 기억하는지 물어봐. 원정 목재로 축제에 쓸 장식도 하나 만들어 보자.',[visit('lava'),visit('ice'),goodsGoal('craft','원정 목재로 장식 제작',1)],
 '뜨거운 종을 식히다 갈라질까 봐 물러났던 얼음섬 친구들. 버림받은 줄 알았던 대장장이가 먼저 손을 내밀었어. “오늘은 같이 울리자.”',95),
 stage('도토리 악보','다람쥐섬에는 악보의 마지막 마디가 남아 있대. 꾸익섬에 돌아와 효선과 혜린에게 인사하고 차나 쿠키를 같이 즐겨 봐.',[visit('squirrel'),friend('hyoseon',2),friend('hyerin',2)],
 '악보의 마지막 줄은 온통 쉼표였어. “이건 듣는 시간이야.” 효선이 찻잔을 내려놓자 일곱 섬에서 배가 다가오는 소리가 났어.',110),
 stage('꾸익섬의 아홉 번째 등불','한 사람과 인사, 차, 쿠키를 모두 나누고 두 친구와 더 가까워져 봐. 열네 명의 목소리와 함께 본섬에서 마지막 불을 켜자.',[
  {label:'친밀도 3인 친구',target:1,get:j=>friends.filter(([id])=>bond(j,id)===3).length},
  {label:'친밀도 2 이상인 친구',target:3,get:j=>friends.filter(([id])=>bond(j,id)>=2).length},
  {label:'일곱 섬의 이야기',target:14,get:j=>summary(j.tale).total}],
 '혜린이 마지막 불을 켰어. 시루가 부두를 향해 꼬리를 흔들고, 효선이 찻잔 아홉 개를 꺼냈지. 초대장의 번진 주소가 드디어 보였어. “돌아올 집이 필요한 모두에게, 꾸익섬에서.”',180)
]
export function progress(j:Journey){
 const stage=stages[j.step]
 const goals=stage?.goals.map(({label,get,target})=>({label,target,value:Math.min(target,get(j))}))??[]
 return {stage,goals,ready:!!stage&&goals.every(g=>g.value===g.target)}
}
export function redeem(j:Journey,index:number,region:Region){
 if(region!=='home'||j.step!==index)return
 const {ready,stage}=progress(j)
 if(!ready||!stage)return
 j.step++
 if(j.step===stages.length)j.tale.ending=true
 return stage
}
