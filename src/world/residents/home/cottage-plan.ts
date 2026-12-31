import {matFloor,onDoormat} from '../../homes/doormat.ts'
type Point={x:number,z:number}
export const cottageSize={width:13.6,depth:11.2},cottageMat={x:1.28,z:1.12}
const themes:Record<string,[string,string,number]>={
 kang:['드라이브 사진관','여행 지도 보기',-1],
 'park-pup':['햇살 드는 서재','책상 살펴보기',1],
 min:['장밋빛 드레스룸','화장대 보기',-1],
 hyoseon:['파도 소리 방','수족관 보기',1],
 hyerin:['시루의 놀이터','시루와 놀기',-1],
 jinju:['언니의 작전실','취미 이야기 나누기',1],taeyoung:['낮잠 반 달리기 반','취미 이야기 나누기',-1],beomjin:['DKRC 본부','취미 이야기 나누기',1],seoyeon:['하트 거울 방','취미 이야기 나누기',-1],
 jiwon:['낚시꾼의 배 방','취미 이야기 나누기',1],yejin:['그림 작업실','취미 이야기 나누기',-1]
}
export function cottagePlan(id:string){
 const [theme,hobby,side]=themes[id]!
 const items=[
  {kind:'hobby',x:4.53*side,z:-4.51,w:3,d:1.7,yaw:0,label:hobby},
  {kind:'bed',x:-5.09*side,z:-3.65,w:2.35,d:3.1,yaw:0},
  {kind:'plant',x:-3.05*side,z:-4.74,w:1.05,d:1.05,yaw:0},
  {kind:'sofa',x:5.85*side,z:.15,w:1.3,d:2.85,yaw:-side*Math.PI/2},
  {kind:'tea',x:3.78*side,z:.17,w:1.1,d:1.6,yaw:-side*Math.PI/2,label:'함께 차 마시기'},
  {kind:'shelf',x:-6.04*side,z:.95,w:.85,d:1.65,yaw:side*Math.PI/2,label:'추억 꺼내기'}
 ] as const
 const host={kind:'host',x:-1.38*side,z:-1.26,w:.96,d:.81,label:'이야기하기'} as const
 const display={kind:'display',x:0,z:-4.97,w:2.21,d:1.08} as const
 const obstacles=[host,display,...items]
 function clear(x:number,z:number){
  return Math.abs(x)<=cottageSize.width/2-.56&&(Math.abs(z)<=cottageSize.depth/2-.56||matFloor(cottageSize.depth/2,x,z,cottageMat))&&
   obstacles.every(o=>Math.abs(x-o.x)>=o.w/2+.44||Math.abs(z-o.z)>=o.d/2+.44)
 }
 // A visit is a temporary pose. Neither the furniture nor free-roam positions move.
 const poses={
  tea:{host:{x:3.66*side,z:-1.24},visitor:{x:3.75*side,z:1.58}},
  host:{host,visitor:{x:.95*side,z:-1.14}},
  shelf:{host:{x:-4.58*side,z:-.24},visitor:{x:-4.51*side,z:2.16}},
  hobby:{host:{x:3.27*side,z:-2.73},visitor:{x:5.49*side,z:-2.62}}
 }
 const stage=(kind:keyof typeof poses)=>poses[kind]
 return {theme,items,host,display,bed:items[1],obstacles,clear,entry:4.25,stage}
}
export const atCottageDoor=(p:Point)=>onDoormat(cottageSize.depth/2,p.x,p.z,cottageMat)
type Plan=ReturnType<typeof cottagePlan>
export function nearby(plan:Plan,p:Point){
 let best=1.47,choice
 for(const o of plan.obstacles){
  if(!('label' in o))continue
  const d=Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.w/2),Math.max(0,Math.abs(p.z-o.z)-o.d/2))
  if(d<best){best=d;choice=o}
 }
 return choice
}
export function moveVisitor(plan:Plan,p:Point,x:number,z:number,dt:number){
 const step=4*Math.min(.08,Math.max(dt,0))/Math.max(1,Math.hypot(x,z))
 const a=p.x,b=p.z
 if(plan.clear(a+step*x,b))p.x=a+step*x
 if(plan.clear(p.x,b+step*z))p.z=b+step*z
 return Math.hypot(p.x-a,p.z-b)
}
