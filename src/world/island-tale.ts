import {residentName} from './community.ts'
import {ids,names,type Region} from './terrain.ts'

type Island=Exclude<Region,'home'|'moon'>
const voices={
 lava:[
  '분화구 옆에서 낡은 삽을 찾았어. 자루에 눈송이가 새겨져 있더라. 얼음 마을 삽이 왜 여기 있었을까?',
  '불꽃에 비춰 보면 이 돌에 길이 보여. 용암 마을에서 얼음 마을까지 걸어서 딱 한나절이래.',
  '할아버지가 풀무를 밟을 때 부르던 노래야. “녹은 눈이 산을 넘네, 종이 울면 길을 내세.”',
  '잿빛 폐광 벽에 작은 손자국 두 개가 있어. 한쪽은 숯검정, 다른 한쪽은 하얀 눈가루야.'
 ],
 sky:[
  '종탑에 걸린 줄을 세어 봤어? 일곱 가닥이야. 옛날엔 마을마다 한 가닥씩 맡았대.',
  '구름 아래로 뭔가 반짝였대. 바다가 아니라 산꼭대기에 가득 찬 호수였다는 거야.',
  '지붕에 달린 풍향계가 전부 같은 곳을 가리켜. 다람쥐섬의 커다란 나무 말이야.',
  '종지기의 악보에 일곱 번째 음만 유난히 짙어. 그 옆에 조그맣게 “지금!” 하고 써 있지.'
 ],
 ice:[
  '빙하 안에서 까맣게 그을린 장갑을 꺼냈어. 손바닥에는 도토리 하나가 꼭 쥐어져 있었어.',
  '오로라가 뜨면 얼음 밑에 지붕들이 보여. 지붕 끝까지 물이 찼던 밤의 기억이래.',
  '눈이 한꺼번에 녹던 해에 온천 마을에서 편지가 왔대. “여기는 다 대피했어. 너흰 무사하니?”',
  '할머니는 뜨거운 돌로 손을 녹이셔. 물이 차오르던 날 용암 마을 친구가 건넨 거래.'
 ],
 amazon:[
  '폭포 뒤 신전에서 옛 지도를 봤어. 일곱 마을을 빙 둘러 해안선이 딱 하나 그려져 있어.',
  '저 덩굴에 매듭이 잔뜩 있지? 모두가 한 줄로 묶고 물살을 건넜대. 맨 끝 매듭은 아기 손만 해.',
  '밀림에서 제일 오래된 나무도 그해의 나이테는 가늘어. 뿌리가 물에 잠겨 한참을 앓았거든.',
  '빗물이 빠지는 길을 따라가 봤어. 신기하게도 땅속 깊은 뿌리랑 꼭 같은 모양이야.'
 ],
 deep:[
  '산호 사이에 돌계단이 있어. 내려가 보니 조개가 다닥다닥 붙은 마을 광장이 나오더라.',
  '난파선에서 건진 항해 일지 첫 줄이 참 이상해. “어제 걸어간 길을 오늘은 배로 간다.”',
  '빈 소라에 귀를 대면 낮은 종소리가 들려. 일곱 번 울리고 나면 물이 쏟아지는 소리가 나.',
  '바닷속 돌길 양쪽에 나란히 삽자국이 났어. 이 깊은 곳까지 누가 땅을 팠을까?'
 ],
 desert:[
  '모래시계 탑에 오래된 물 자국이 있어. 저 높은 곳까지 차올랐으니, 대체 얼마나 큰 호수였을까?',
  '오아시스 밑 수로는 끝이 여섯 갈래야. 물을 한꺼번에 나눠 흘려보내도록 만들었대.',
  '모래를 털어 내니 돌에 이름이 빼곡했어. 마지막 줄은 “집집마다 한 사람씩, 삽을 들고 광장으로.”',
  '협곡에서 찾은 낡은 신발 한 짝이야. 밑창에 하얀 눈과 까만 화산재가 나란히 박혀 있어.'
 ],
 squirrel:[
  '도토리 거목의 굵은 뿌리는 여섯 갈래야. 끝마다 바다 건너 친구들이 사는 마을이 하나씩 있어.',
  '나무 속에 편지함이 있었어. 일곱 마을의 이야기를 모아야 마지막 편지를 읽을 수 있대.',
  '우리 집에서는 멀리 떠나는 친구한테 꼭 도토리 하나를 쥐여 줘. 바다가 생긴 날부터 그랬대.',
  '물에 번진 편지 맨 끝에 이 말만 남았어. “내일 아침에도 일곱 마을의 불빛을 셀 수 있기를.”'
 ]
} as const satisfies Record<Island,readonly [string,string,string,string]>

export const finale='한 땅에 살던 일곱 마을이 산 위 호수에 잠기려던 밤, 일곱 번째 종이 울렸어. 모두가 거목의 여섯 뿌리를 따라 파 둔 물길을 열었지. 물살이 그 길을 바다까지 넓히면서 땅은 일곱 섬으로 갈라졌어. 그날 밤, 나무 위에서 세어 본 마을의 불빛은 여전히 일곱이었단다.'
export const epilogue='편지를 뒤집자 삐뚤빼뚤한 그림이 나타났어. 일곱 섬을 점선으로 잇는 작은 배와 그 위에 실린 도토리 한 자루. “내일은 우리가 놀러 갈게. 배 타는 법을 배웠거든!”'

export const chapters=(Object.keys(voices) as Island[]).map(id=>({
 id,name:names[ids.indexOf(id)]!,
 clues:voices[id].map((line,index)=>({id,key:id+'-'+index,who:residentName(id,index)!,line}))
}))
export type Clue=typeof chapters[number]['clues'][number]
export function clueFor(id:Region,index:number){
 return chapters.find(c=>c.id===id)?.clues[index]
}

type Tale={heard:string[],ending:boolean}
const known=chapters.flatMap(c=>c.clues.map(v=>v.key))
const count=(heard:string[])=>chapters.filter(c=>c.clues.some(v=>heard.includes(v.key))).length
export function readTale(raw:string|null):Tale{
 try{
  const data=JSON.parse(raw??'null')
  if(Array.isArray(data?.heard)){
   const heard=[...new Set<string>(data.heard.filter((k:string)=>known.includes(k)))]
   return {heard,ending:data.ending===true&&count(heard)===chapters.length}
  }
 }catch{ /* Damaged notes do not affect the rest of the save. */ }
 return {heard:[],ending:false}
}
// Reading an old note never counts as visiting its speaker.
export function hear(tale:Tale,clue:Clue):Tale{
 const heard=tale.heard.includes(clue.key)?tale.heard:[...tale.heard,clue.key]
 const ending=tale.ending||clue.id==='squirrel'&&count(heard)===chapters.length
 return {heard,ending}
}
export function summary({heard,ending}:Tale){
 return {islands:count(heard),total:heard.length,ending,epilogue:ending&&heard.length===known.length}
}
