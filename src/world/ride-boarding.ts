// The boarding sequence every ride plays before it moves: walk to the seat,
// sit down, lock the restraint, wait for the attendant's check, then go.
// The ride clock is held at zero until the sequence ends, so every client
// that shares a start time sees the same step.
export const boardingSteps=[
 {id:'step',label:'탑승',until:1.5},
 {id:'sit',label:'착석',until:2.3},
 {id:'bar',label:'안전장치',until:3.3},
 {id:'check',label:'안전 확인',until:4.4}
] as const
export const boardingPrep=boardingSteps[boardingSteps.length-1]!.until
const clamp=(x:number)=>Math.min(1,Math.max(0,x))
const ease=(x:number)=>{const u=clamp(x);return u*u*(3-2*u)}
export function boardingStage(seconds:number){
 const t=Math.max(0,seconds)
 const index=boardingSteps.findIndex(s=>t<s.until)
 const id=index<0?'go' as const:boardingSteps[index]!.id
 return {
  index:index<0?boardingSteps.length:index,id,
  walk:ease(t/1.3),
  sit:ease((t-1.5)/.7),
  bar:ease((t-2.3)/.8),
  check:index===3?ease((t-3.3)/.3)*(1-ease((t-4.1)/.3)):0,
  ride:Math.max(0,t-boardingPrep)
 }
}
type Restraint={style:'harness'|'lap'|'belt',label:string,check:string}
const restraints:Record<string,Restraint>={
 coaster:{style:'harness',label:'어깨 안전바',check:'안전바를 하나씩 눌러 확인했어요!'},
 tower:{style:'harness',label:'어깨 고정 장치',check:'발을 내리고 어깨 장치를 잠갔어요!'},
 ship:{style:'lap',label:'무릎 안전바',check:'안전바를 당겨 확인했어요!'},
 cups:{style:'lap',label:'무릎 안전바',check:'찻잔 문과 안전바를 닫았어요!'},
 wheel:{style:'lap',label:'곤돌라 안전바',check:'곤돌라 문을 잠갔어요!'},
 carousel:{style:'belt',label:'허리 벨트',check:'벨트를 딸깍 채웠어요!'},
 swing:{style:'belt',label:'안전벨트',check:'벨트와 체인을 확인했어요!'}
}
export function restraintFor(kind:string):Restraint{return restraints[kind]??restraints.ship!}
