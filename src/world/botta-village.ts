// Stable prop IDs keep the same cottage, wardrobe and promenade models.
export const bottaCenter={x:39,z:17}
const hosts=[
 {id:'chicken',partner:'toast',name:'조현덕',role:'보따 편집자',place:'바삭바삭 치킨집',roof:0xd95837,accent:0xffbd39,
  welcome:'다이어트 첫날 브이로그 편집 중이야. 운동 장면이 3초고 닭다리 장면이 30분인데…',
  choices:[['운동부터!','하나, 둘! 이 닭다리, 생각보다 훌륭한 아령인데?','현덕아, 그 아령 자꾸 가벼워지는 것 같아.'],
   ['짧게 편집해','30분을 3초로 줄였어. 나 꽤 소식하는 것 같지?','먹는 소리도 빨라져서 다람쥐 한 마리 같아!'],
   ['같이 걷자','한 바퀴 돌고 올게! 호빈아, 내 닭다리 좀 지켜 줘.','응, 외롭지 않게 내 식빵이랑 옆에 앉혀 둘게.']]},
 {id:'toast',partner:'chicken',name:'김호빈',role:'보따 편집자',place:'노릇노릇 빵집',roof:0xb16a39,accent:0xffcb68,
  welcome:'먼 길 걸어왔구나. 가장 포근한 식빵 쪽은 너 줄게. 나머지는 베개로 쓸까 해.',
  choices:[['한 장만 줘','따뜻할 때 먹어. 손 시릴까 봐 양쪽에 빵을 대 봤어.','우리 편집실에도 그 토스트 장갑 두 켤레만!'],
   ['편집 도와줄까?','고마워. 파도 소리를 조금만 왼쪽으로 옮겨 줄래? 바다가 오른쪽 귀에만 들어와.','잠깐, 나도 볼륨 줄여 줘. 내 배꼽시계 울린다!'],
   ['좀 쉬어 갈래','여기 기대. 구름이 지나가는 부분만 느리게 재생해 놨어.','야, 진짜 느려졌잖아. 저 구름 빵 모양이야!']]},
 {id:'spoon',partner:'peace',name:'김원식',role:'보따 · 게임 마니아',place:'한술 더 식당',roof:0xe86a28,accent:0xffb44b,
  welcome:'캡사이신을 너무 먹어서 미각이 잠들었어. 잠깐만, 이 판만 깨고… 아까도 그 말 했나?',
  choices:[['매운맛 도전','다현아, 이거 맹물이지? 아무렇지도 않은데. 한 판 더!','실험 결과 발표! 고추는 졌고, 원식이 키보드만 빨개졌습니다.'],
   ['보스가 떴어!','어디? 어디?! 아, 다현이가 또 내 화면에 고추 그림 붙였네.','메롱! 이번 보스는 공격하면 매운맛이 두 배야.'],
   ['잠깐 쉬자','알았어. 저장부터… 다현아, 내 저장 버튼 어디 갔어?','히히, 딱 5초만 숨겼어. 이따 둘이 협동 모드 할까?']]},
 {id:'peace',partner:'spoon',name:'조다현',role:'보따 · 유튜버 겸 과학자',place:'찰칵 실험실',roof:0x496db8,accent:0xfe9acc,
  welcome:'쉿, 카메라 켰어! 오늘의 실험은 원식이가 게임에서 눈 떼는 데 몇 초 걸리나 보기. 메롱!',
  choices:[['고추 흔들기','원식아, 화면 좀 봐! 전설의 불고추 아이템이야!','그거 내 숟가락에 올려 봐. 맵기 능력치가 0인데?'],
   ['효과음 내기','띠링! 레벨 업! …봐 봐, 숟가락 들고 바로 돌아보잖아.','다현아, 그 소리 녹음했어? 내 알람으로 쓰게!'],
   ['실험 종료?','오늘 실험은 실패! 원식이가 눈치채기 전에 도망가야지. 메롱!','실패 아니야. 내가 네 영상에 좋아요 누르러 나왔잖아.']]}
] as const
type HostId=typeof hosts[number]['id']
export function conversationBeat(id:HostId,choice:number|readonly [string,string,string],seconds:number){
 const host=hosts.find(h=>h.id===id)!,lines=typeof choice==='number'?host.choices[choice]!:choice
 return seconds<2.55?{id,line:lines[1]}:{id:host.partner,line:lines[2]}
}
export const bottaHomes=hosts.map((host,i)=>{
 const x=bottaCenter.x+(i-1.5)*4.5,z=bottaCenter.z-2.9
 return {...host,x,z,counter:z+3.5,spot:{x,z:z+6.5}}
})
export const bottaSpot=bottaHomes[0]!.spot
const secondGreetings=[
 '오늘은 계단 오르는 장면만 모아 봤어. 편집하다가 나까지 숨차네!',
 '방금 나온 따뜻한 빵이야. 네가 오는 길에 식지 말라고 내가 먼저 담요를 덮어 줬어.',
 '한 판만 더 하려다 해가 떴어. 어? 이 빨간 건 딸기잼이 아니라 다현이의 불소스였어?',
 '메롱! 오늘은 원식이의 숟가락이 게임 조이스틱으로도 작동하는지 실험 중이야.'
]
export function hostOpening(index:number,visit:number){
 return visit%2?secondGreetings[index]!:bottaHomes[index]!.welcome
}

// Only one neighbor in each pair uses their shared gap at a time. Walk
// around the edge of the stall, then pause by the road to greet visitors.
export function marketWalk(index:number,seconds:number){
 const h=bottaHomes[index]!,side=index%2?-1:1
 const phase=seconds%40-(index%2?23:4)-(index>=2?1:0)
 const u=Math.max(0,Math.min(5,phase,14-phase))
 const x=side*(Math.min(2.25,u*1.125)-Math.max(0,u-4)*1.05)
 const z=Math.min(2.84,Math.max(0,u-2)*1.42)
 const moving=u>0&&u<5
 const yaw=u<2?side*Math.PI/2:u<4?0:-side*Math.PI/2
 return {x:h.x+x,z:h.counter+z,moving,yaw:moving?yaw+(phase>7?Math.PI:0):0}
}
// What a host can be busy with. Everything is play: no damage, no rewards.
export type BottaAct='stall'|'walk'|'chase'|'bonk'|'laugh'|'surprised'|'chat'|'listen'|
 'film'|'pose'|'selfie'|'cheers'|'squat'|'dance'|'taste'|'nap'|'game'|'call'|'stretch'|'lab'
// Between customers each one has habits of their own.
const alone:readonly (readonly BottaAct[])[]=[
 ['squat','stall','taste','call','stall','film','stretch'],
 ['nap','stall','stretch','taste','stall','film','dance'],
 ['game','stall','taste','game','stall','stretch','call'],
 ['lab','stall','selfie','dance','stretch','lab','film']
]
// Ten-second scenes for two by the road: [name, left host, right host].
type Duet=readonly [scene:string,left:BottaAct,right:BottaAct]
const duets:readonly (readonly Duet[])[]=[[
 ['film','film','pose'],['cheers','cheers','cheers'],['nap','film','nap'],['nap','laugh','surprised'],['squat','squat','squat'],
 ['','chat','listen'],['film','pose','film'],['dance','dance','dance'],['squat','squat','stretch'],['','call','listen'],['cheers','taste','taste']
],[
 ['game','game','listen'],['film','pose','film'],['taste','taste','laugh'],['taste','surprised','laugh'],['dance','dance','dance'],
 ['nap','nap','film'],['','listen','call'],['cheers','cheers','cheers'],['game','game','lab'],['film','selfie','selfie'],['','chat','listen']
]]
const quads=[['photo','selfie'],['cheers','cheers'],['dance','dance']] as const
const ring=[{x:-2.1,z:3.1},{x:-.75,z:2.3},{x:.75,z:2.3},{x:2.1,z:3.1}] as const
const mod=(n:number,m:number)=>((n%m)+m)%m
// Which evening it is for a pair: everyone together, the old hammer joke, or
// three little scenes of their own. The two pairs are never on the same page.
function plan(pair:number,cycle:number){
 if(mod(cycle,4)===3)return 'quad'
 const day=mod(cycle+pair*2,12)
 return day<3?'classic':'duet'
}
const duetAt=(pair:number,cycle:number,t:number)=>duets[pair]![mod(cycle*3+Math.min(2,Math.floor((t-52)/10)),11)]!
const quadAt=(cycle:number)=>quads[mod(Math.floor(cycle/4),3)]!
export function bottaLife(index:number,seconds:number){
 const h=bottaHomes[index]!,t=mod(seconds,100),cycle=Math.floor(seconds/100),pair=index>>1
 const make=(x:number,z:number,yaw:number,moving:boolean,kind:BottaAct)=>({x,z,yaw,moving,kind})
 if(t<40||t>=94){
  const at=marketWalk(index,t<40?t:40),habits=alone[index]!
  return {...at,kind:at.moving||t>=94?'stall' as const:habits[mod(cycle*3+Math.floor(t/8)+index,habits.length)]!}
 }
 const side=index%2?-1:1,mid=bottaHomes[index-index%2]!.x+2.25
 const start={x:h.x,z:h.counter},corner={x:h.x+side*1.98,z:h.counter},
 gate={x:corner.x,z:h.counter+3.35}
 const q={x:mid-side*1.36,z:h.counter+3.35}
 // One steady walking pace, so the pair files through the gap one by one.
 const path=[start,corner,gate,q],legs=[1.98,3.35,Math.abs(gate.x-q.x)],length=legs[0]!+legs[1]!+legs[2]!
 const transit=(walked:number,back:boolean)=>{
  const d=Math.max(0,Math.min(length,back?length-walked:walked))
  let leg=0,rest=d
  while(leg<2&&rest>legs[leg]!)rest-=legs[leg++]!
  const a=path[leg]!,b=path[leg+1]!,f=Math.min(1,rest/legs[leg]!),moving=d>0&&d<length
  return make(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,moving?Math.atan2(b.x-a.x,b.z-a.z)+(back?Math.PI:0):d?side*Math.PI/2:0,moving,moving?'walk':d?'listen':'stall')
 }
 if(t<52)return transit((t-(index%2?43:40))*.9,false)
 if(t>=82)return transit((t-(index%2?82:84))*.9,true)
 const inward=side*Math.PI/2,mode=plan(pair,cycle)
 if(mode==='quad'){
  // All four meet in a half circle on the open lane, facing the visitor.
  const end={x:bottaCenter.x+ring[index]!.x,z:h.counter+ring[index]!.z}
  const u=Math.min(1,(t-52)/5,(82-t)/5),f=Math.max(0,u*u*(3-2*u))
  const x=q.x+(end.x-q.x)*f,z=q.z+(end.z-q.z)*f
  if(u<1)return make(x,z,Math.atan2(end.x-q.x,end.z-q.z)+(t>60?Math.PI:0),true,'walk')
  const centre=Math.atan2(bottaCenter.x-x,h.counter+4.3-z)
  if(t<65)return make(x,z,centre,false,(Math.floor((t-57)/2)+4-index)%4?'listen':index===0?'call':'chat')
  if(t<73)return make(x,z,quadAt(cycle)[0]==='cheers'?centre:centre*.35,false,quadAt(cycle)[1])
  return make(x,z,centre,false,'laugh')
 }
 if(mode==='duet'){
  const [,left,right]=duetAt(pair,cycle,t),kind=index%2?right:left
  // A step closer, half turned to the road, so both faces and hands are seen.
  const near=Math.max(0,Math.min(1,(t-52)/1.2,(82-t)/1.2)),x=q.x+side*.54*near
  if(near<1)return make(x,q.z,inward+(t>60?Math.PI:0),true,'walk')
  return make(x,q.z,inward*(kind==='dance'||kind==='selfie'?.15:kind==='film'||kind==='pose'?.8:.55),false,
   left==='chat'&&(Math.floor(t/3)+index)%2?'chat':left==='chat'?'listen':kind)
 }
 const pattern=mod(cycle+pair*2,3),bonker=index%2===mod(cycle+pair*2,2)
 const chaseStart=pattern===2?62:52
 if(t<72&&(pattern===1||t<chaseStart))return make(q.x,q.z,inward*.7,false,(Math.floor(t/3)+index)%2?'chat':'listen')
 const a=(t-chaseStart)/(72-chaseStart)*2*Math.PI+Math.PI+(index%2)*Math.PI
 if(t<72){
  const x=mid+1.36*Math.cos(a),z=h.counter+3.35+.7*Math.sin(a)
  return make(x,z,Math.atan2(-1.36*Math.sin(a),.7*Math.cos(a)),true,'chase')
 }
 return make(q.x,q.z,inward*.8,false,t<77?(bonker?'bonk':'surprised'):'laugh')
}
// Friends standing together right now, for anyone who wants to listen in.
export function bottaMeetings(seconds:number){
 const t=mod(seconds,100),cycle=Math.floor(seconds/100)
 if(t<52||t>=82)return []
 if(mod(cycle,4)===3)return t<57||t>=77?[]:[{members:[0,1,2,3],x:bottaCenter.x,z:bottaHomes[0]!.counter+2.7,cycle,scene:quadAt(cycle)[0] as string}]
 return [0,1].flatMap(pair=>{
  if(bottaLife(pair*2,seconds).moving)return []
  const h=bottaHomes[pair*2]!
  return [{members:[pair*2,pair*2+1],x:h.x+2.25,z:h.counter+3.35,cycle,scene:plan(pair,cycle)==='duet'?duetAt(pair,cycle,t)[0]:''}]
 })
}
export function bottaReserved(x:number,z:number,margin=0){
 return Math.abs(x-bottaCenter.x)<=9.5+margin&&Math.abs(z-bottaCenter.z)<=5.5+margin
}
export function bottaBlocked(x:number,z:number){
 if(!bottaReserved(x,z))return false
 return Math.abs(x-bottaCenter.x)<8.82&&Math.abs(z-(bottaCenter.z-2.9))<1.99||bottaHomes.some(h=>
  Math.abs(x-h.x)<1.69&&z>h.counter-.83&&z<h.counter+1.49)
}
export function nearBotta(x:number,z:number){
 if(!bottaReserved(x,z)||bottaBlocked(x,z))return
 return bottaHomes.find(h=>Math.abs(x-h.x)<2.09&&z>h.counter&&z<h.counter+4.26)
}
