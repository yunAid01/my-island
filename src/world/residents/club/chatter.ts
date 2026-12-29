import type {ClubId} from './people.ts'
import {groupRunTiming,type GroupRunPhase} from './group-run.ts'
import {clubStay} from './days.ts'
export type ChatterMember={id:ClubId,x:number,z:number,speed:number,kind:string,groupRun?:GroupRunPhase}
type Line=readonly [ClubId,string]
const all:readonly ClubId[]=['beomjin','taeyoung','seoyeon']
const stories:readonly (readonly Line[])[]=[
 [['beomjin','연구도 달리기도 한 걸음씩이지!'],['taeyoung','그래 .. 중간에 좀 쉬기는 하자.....'],['seoyeon','맞아! 호흡 맞춰 천천히 가자.'],['beomjin','오늘은 함께 완주하기로!']],
 [['seoyeon','거문고 장단처럼 발맞춰 뛰어 볼까?'],['beomjin','하나, 둘! 대장부터 박자 맞춘다.'],['taeyoung','음 .. 그 박자로 낮잠도 잘 오겠네.....'],['seoyeon','아하하! 낮잠은 끝나고!']],
 [['taeyoung','오늘 회로 생각하다가 시간이 다 갔네.....'],['beomjin','바람 좀 쐐. 연구 생각은 잠깐 내려놓자.'],['seoyeon','지금은 우리끼리 산책하는 시간!'],['taeyoung','그래 .. 이 시간이 참 좋다.']],
 [['beomjin','여기 바람 좋다! 다음 달리기 코스 어때?'],['seoyeon','발레 스트레칭부터 같이 하자.'],['taeyoung','물 챙겼지..... 오늘은 서두르지 말고.'],['beomjin','부회장님 말씀이 늘 옳습니다!']]
]
const pairs:Record<string,readonly Line[]>={
 'beomjin/taeyoung':[['beomjin','한 바퀴 더 갈까?'],['taeyoung','그래 .. 천천히 간다면.....'],['beomjin','좋아. 같이 걷는 것도 훈련이지!']],
 'beomjin/seoyeon':[['seoyeon','장단 맞추면 걸음이 편해져.'],['beomjin','좋다! 거문고 박자에 맞춰 볼까?'],['seoyeon','무리하지 말고 호흡부터!']],
 'taeyoung/seoyeon':[['taeyoung','연습 끝났어? 바람 좋네.....'],['seoyeon','응! 오늘은 쉬엄쉬엄 걸을 거야.'],['taeyoung','그래 .. 우리 속도로 가자.']]
}
const gap=(a:ChatterMember,b:ChatterMember)=>Math.hypot(a.x-b.x,a.z-b.z)
const fits=(a:ChatterMember,b:ChatterMember)=>gap(a,b)>=1.5&&gap(a,b)<=5.25
export const chatterPeriod=46,chatterTurn=4.1
export function clubChatter(t:number,present:readonly ChatterMember[]){
 if(!Number.isFinite(t)||t<0)return
 let round=Math.floor(t/chatterPeriod),age=t%chatterPeriod
 const available=all.flatMap(id=>present.find(p=>p.id===id&&p.speed<=.05&&p.kind!=='nap'&&(!p.groupRun||p.groupRun==='pause'))??[])
 let group=available.length===3&&available.every((p,i)=>available.slice(i+1).every(q=>fits(p,q)))?available:undefined
 if(!group){const a=available.find((p,i)=>available.slice(i+1).some(q=>fits(p,q)));const b=a&&available.find(p=>p!==a&&fits(a,p));if(a&&b)group=[a,b]}
 if(!group)return
 if(group.every(p=>p.groupRun==='pause')){const timing=groupRunTiming(3*clubStay);if(timing){round=Math.floor(t/timing.period);age=t%timing.period-timing.rest;if(age<0)return}}
 const script=group.length===3?stories[round%stories.length]!:pairs[group.map(p=>p.id).join('/')]!
 const turn=Math.floor(age/chatterTurn),line=script[turn]
 if(!line)return
 const [who,text]=line,speaker=group.find(p=>p.id===who)!
 return {speaker,text,participants:group,lines:script,turn,round,speaking:age%chatterTurn<chatterTurn-.35}
}
