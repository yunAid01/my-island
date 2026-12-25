import {bottaCenter,bottaHomes} from './botta-stalls.ts'
export {bottaCenter,bottaHomes,bottaSpot,marketWalk} from './botta-stalls.ts'
export {bottaLife,bottaMeetings} from './botta-day.ts'

type HostId=typeof bottaHomes[number]['id']
export function conversationBeat(id:HostId,choice:number|readonly [string,string,string],seconds:number){
 const host=bottaHomes.find(h=>h.id===id)!,lines=typeof choice==='number'?host.choices[choice]!:choice
 return seconds<2.55?{id,line:lines[1]}:{id:host.partner,line:lines[2]}
}
const secondGreetings=[
 '오늘은 계단 오르는 장면만 모아 봤어. 편집하다가 나까지 숨차네!',
 '방금 나온 따뜻한 빵이야. 네가 오는 길에 식지 말라고 내가 먼저 담요를 덮어 줬어.',
 '한 판만 더 하려다 해가 떴어. 어? 이 빨간 건 딸기잼이 아니라 다현이의 불소스였어?',
 '메롱! 오늘은 원식이의 숟가락이 게임 조이스틱으로도 작동하는지 실험 중이야.'
]
export function hostOpening(index:number,visit:number){
 return visit%2?secondGreetings[index]!:bottaHomes[index]!.welcome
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
