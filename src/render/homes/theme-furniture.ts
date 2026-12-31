import {setBuilds,setUses} from '../furniture-sets/index.ts'
import {type Build,navy,steel,cream,gold,piece} from './themes/parts.ts'
import {bookcase,corduroy,pleatLamp} from './themes/study.ts'
import {benchPress,treadmill,rack} from './themes/gym.ts'
import {bath,washStand,towelShelf} from './themes/bath.ts'
import {retroFridge,oven,bar,booth,stove} from './themes/diner.ts'

const gymBall:Build=(model,c)=>{
 piece(model,'stand',y=>{y.ring(navy,.34,.05,[0,.055,0],[Math.PI/2,0,0]);for(let i=0;i<3;i++){const a=i*2.094;y.slab(gold,[Math.sin(a)*.34,.03,Math.cos(a)*.34],[.11,.06,.11],.025)}})
 const ball=piece(model,'ball',y=>{
  const turn:(readonly [number,number])[]=Array.from({length:49},(_,i)=>{const a=-Math.PI/2+i/48*Math.PI,r=.5-.012*(Math.abs(a)<1.15?Math.abs(Math.sin(a*11))**6:0);return [Math.max(0,Math.cos(a)*r),Math.sin(a)*r]})
  y.lathe(c,turn,[0,0,0],undefined,40);y.lathe(cream,[[0,0],[.035,0],[.03,.012],[0,.014]],[0,.496,0],undefined,12)
 },[0,.57,0],.38)
 return (u,t)=>{const hop=Math.abs(Math.sin(t*4.2)),land=1-Math.min(1,hop*4);ball.position.y=.57+u*.34*hop;ball.scale.set(1+u*.05*land,1-u*.09*land,1+u*.05*land)}
}
const barStool:Build=(model,c)=>{
 piece(model,'post',y=>{y.lathe(steel,[[0,0],[.3,0],[.3,.02],[.24,.05],[.06,.075],[.045,.12],[.04,.68],[.09,.72],[0,.72]],[0,0,0],undefined,26);y.ring(steel,.23,.02,[0,.3,0],[Math.PI/2,0,0]);for(let i=0;i<3;i++){const a=i*2.094;y.tube(steel,[[0,.3,0],[Math.sin(a)*.23,.3,Math.cos(a)*.23]],.014,6)}},[0,0,0],.32)
 const top=piece(model,'stool-top',y=>{
  y.lathe((_,h)=>h<.055?steel:c,[[0,0],[.33,0],[.35,.02],[.35,.055],[.385,.075],[.395,.12],[.36,.165],[.2,.185],[0,.19]],[0,0,0],undefined,30)
  y.lathe(cream,[[0,0],[.022,0],[.016,.012],[0,.014]],[0,.188,0],undefined,10);y.slab(c,[0,.32,-.34],[.52,.24,.1],.045,[-.12,0,0]);for(const s of [-1,1])y.tube(steel,[[s*.16,.03,-.28],[s*.17,.12,-.4],[s*.17,.3,-.36]],.018,6)
 },[0,.7,0],.45)
 return (u,t)=>{top.rotation.y=u*Math.sin(t*1.4)*.12}
}
export const themeBuilds=[benchPress,treadmill,rack,gymBall,bookcase,corduroy,pleatLamp,bath,washStand,towelShelf,retroFridge,oven,bar,barStool,booth,stove,...setBuilds] as const
// How each one is used: a seat (metres above the floor and forward of centre)
// or a switch with its two labels.
export type ThemeUse={label:string,seat?:{y:number,forward:number,back?:boolean,pose?:'run'|'soak'|'lift'},off?:string,say:string}
export const themeUses:readonly ThemeUse[]=[
 {label:'벤치에 앉아 운동하기',seat:{y:.655,forward:.52,pose:'lift'},say:'하나, 둘! 오늘은 가볍게 열 번만.'},
 {label:'러닝머신 달리기',seat:{y:.26,forward:.12,back:true,pose:'run'},say:'제자리인데도 바람이 부는 기분이야.'},
 {label:'덤벨 고르기',off:'덤벨 내려놓기',say:'알록달록해서 다 들어 보고 싶어.'},
 {label:'짐볼 튕기기',off:'짐볼 멈추기',say:'통, 통, 통! 생각보다 높이 튀네.'},
 {label:'책 구경하기',off:'책 꽂아 두기',say:'맨 위 칸에는 섬 지도책이 있어.'},
 {label:'골덴 소파에 앉기',seat:{y:.7,forward:.3},say:'도톰한 골덴이 폭신하고 따뜻해.'},
 {label:'스탠드 켜기',off:'스탠드 끄기',say:'주름갓 사이로 노란 불빛이 번져.'},
 {label:'온천탕에 들어가기',seat:{y:.2,forward:-.3,pose:'soak'},say:'하아… 어깨까지 스르르 풀린다.'},
 {label:'물 틀기',off:'물 잠그기',say:'따뜻한 물이 졸졸 나와.'},
 {label:'수건 고르기',off:'수건 접어 두기',say:'햇볕에 말린 냄새가 나.'},
 {label:'냉장고 열기',off:'냉장고 닫기',say:'시원한 우유랑 사과가 있어.'},
 {label:'오븐 켜기',off:'오븐 끄기',say:'빵 굽는 냄새가 솔솔.'},
 {label:'간식 구경하기',off:'그만 보기',say:'딸기 케이크가 나를 보고 있어.'},
 {label:'바 스툴에 앉기',seat:{y:.89,forward:.05},say:'빙글, 한 바퀴 돌고 싶은 의자야.'},
 {label:'부스석에 앉기',seat:{y:.61,forward:-.5},say:'구석 자리는 언제나 인기 만점.'},
 {label:'난로 켜기',off:'난로 끄기',say:'주전자가 보글보글, 방이 훈훈해져.'},...setUses
]
