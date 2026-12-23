// The four labels describe props in the supplied drawing and are in-game nicknames.
export const bottaCenter={x:39,z:17}
const hosts=[
 {id:'chicken',name:'치킨',place:'바삭바삭 치킨집',roof:0xd95837,accent:0xffbd39,
  welcome:'우리 먹방 골목에 잘 왔어! 오늘 닭다리랑 같이 먹을 채소를 골라 줄래?',
  choices:[['당근','당근 튀김을 하나씩 들고… 자, 다 같이 바삭!'],
   ['토마토','토마토 샌드위치 완성! 어라, 벌써 한 조각이 사라졌어.'],
   ['호박','호박 수프에 빵을 퐁당! 잠깐, 숟가락이 세 개뿐인데?']]},
 {id:'toast',name:'토스트',place:'노릇노릇 빵집',roof:0xb16a39,accent:0xffcb68,
  welcome:'새벽부터 빵을 구웠어. 동네 친구들한테 나눠 줄 건데, 뭘 발라 볼까?',
  choices:[['딸기잼','하트 모양으로 잼을 발랐어. 첫 조각은 네 거야!'],
   ['꿀버터','버터가 사르르 녹네. 옆집까지 고소한 냄새가 나겠어.'],
   ['달걀','반숙 달걀에 소금 톡톡! 앗, 내 안경에 김이 서렸어.']]},
 {id:'spoon',name:'숟가락',place:'한술 더 식당',roof:0x2f8178,accent:0xff9753,
  welcome:'내 숟가락 소리 들려? 냄비를 두드리면 다들 달려와. 오늘은 무슨 국을 끓일까?',
  choices:[['떡국','별 모양 떡을 넣어 봤어. 별을 먹으면 소원이 이뤄질까?'],
   ['버섯탕','버섯이 둥둥 떠다니네. 작은 섬 하나가 냄비에 생겼어!'],
   ['미역국','생일은 아니지만… 오늘 우리 만난 날이니까 축하하자!']]},
 {id:'peace',name:'브이',place:'찰칵 스튜디오',roof:0x496db8,accent:0xfe9acc,
  welcome:'머리색까지 화면에 쏙 들어왔어. 오늘 보따 영상의 마지막 장면, 같이 찍을래?',
  choices:[['더블 브이','양손을 들고 브이! 앗, 카메라 버튼은 누가 누르지?'],
   ['손하트','하트 반쪽씩 맞추면 완성! 오늘 썸네일은 이걸로 하자.'],
   ['다 같이 인사','하나, 둘, 셋! 다음에 또 먹으러 와. 보따마을에서 기다릴게!']]}
] as const
export const bottaHomes=hosts.map((host,i)=>{
 const x=bottaCenter.x+(i-1.5)*4.5,z=bottaCenter.z-2.9
 return {...host,x,z,counter:z+3.5,spot:{x,z:z+6.5}}
})
export const bottaSpot=bottaHomes[0]!.spot
export function bottaReserved(x:number,z:number,margin=0){
 return Math.abs(x-bottaCenter.x)<=9.5+margin&&Math.abs(z-bottaCenter.z)<=5.5+margin
}
export function bottaBlocked(x:number,z:number){
 if(!bottaReserved(x,z))return false
 return bottaHomes.some(h=>Math.abs(x-h.x)<2.08&&Math.abs(z-h.z)<1.99||
  Math.abs(x-h.x)<1.69&&z>h.counter-.83&&z<h.counter+1.49)
}
export function nearBotta(x:number,z:number){
 if(!bottaReserved(x,z)||bottaBlocked(x,z))return
 return bottaHomes.find(h=>Math.abs(x-h.x)<2.09&&z>h.counter&&z<h.counter+4.26)
}
