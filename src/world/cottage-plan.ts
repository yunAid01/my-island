type Point={x:number,z:number}
const themes:Record<string,[string,string,number]>={
 kang:['드라이브 사진관','여행 지도 보기',-1],
 'park-pup':['햇살 드는 서재','책상 살펴보기',1],
 min:['장밋빛 드레스룸','화장대 보기',-1],
 hyoseon:['파도 소리 방','수족관 보기',1],
 hyerin:['시루의 놀이터','시루와 놀기',-1]
}
export function cottagePlan(id:string){
 const [theme,hobby,side]=themes[id]!
 const items=[
  {kind:'hobby',x:3.17*side,z:-2.98,w:3,d:1.7,yaw:0,label:hobby},
  {kind:'bed',x:-3.5*side,z:-2.14,w:2.35,d:3.1,yaw:0},
  {kind:'plant',x:-1.76*side,z:-3.12,w:1.05,d:1.05,yaw:0},
  {kind:'sofa',x:4.17*side,z:.07,w:1.3,d:2.85,yaw:-side*Math.PI/2},
  {kind:'tea',x:2.42*side,z:.17,w:1.1,d:1.6,yaw:-side*Math.PI/2,label:'함께 차 마시기'},
  {kind:'shelf',x:-4.37*side,z:1.3,w:.85,d:1.65,yaw:side*Math.PI/2,label:'추억 꺼내기'}
 ] as const
 const host={kind:'host',x:-1.12*side,z:-.76,w:.96,d:.81,label:'이야기하기'} as const
 const display={kind:'display',x:0,z:-3.37,w:2.21,d:1.08} as const
 const obstacles=[host,display,...items]
 function clear(x:number,z:number){
  return Math.abs(x)<=4.47&&z>=-3.46&&z<=3.48&&
   obstacles.every(o=>Math.abs(x-o.x)>=o.w/2+.44||Math.abs(z-o.z)>=o.d/2+.44)
 }
 return {theme,items,host,display,bed:items[1],obstacles,clear,entry:2.5}
}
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
