import type {IsleId} from '../../station-lines.ts'

export type FoeShape='papers'|'clock'|'coffee'|'golden'|'bookking'|'sweeper'|'signal'|'vending'|'penguin'|'crusher'
/** hp: hits to pop. pace: metres a second. size: metres tall. bold: comes at you; others run away or just hop about. */
export type Foe={id:FoeShape,isle:IsleId,name:string,hp:number,pace:number,size:number,mood:'bold'|'shy'|'calm',miles:number,note:string,count:number,near:readonly (readonly [number,number])[],boss?:true,rare?:true}
// Nobody is hurt: a monster pops into paper stars and comes back later, and a
// player who is bumped only sits down for a moment. Places are east and north.
export const foes:readonly Foe[]=[
 {id:'papers',isle:'dankook',name:'과제 더미',hp:2,pace:1.5,size:1.2,mood:'calm',miles:14,count:5,note:'마감이 다가오면 한 장씩 늘어난다.',near:[[-60,120],[-120,60],[80,204],[-227,95]]},
 {id:'clock',isle:'dankook',name:'도망가는 알람시계',hp:2,pace:4.6,size:1,mood:'shy',miles:22,count:4,note:'끄려고 하면 꼭 도망간다.',near:[[-187,272],[-91,-14],[20,-20]]},
 {id:'coffee',isle:'dankook',name:'밤샘 커피컵',hp:3,pace:3,size:1.15,mood:'bold',miles:26,count:4,note:'세 잔째부터 말이 많아진다.',near:[[66,20],[141,-70],[219,30]]},
 {id:'golden',isle:'dankook',name:'황금 족보',hp:3,pace:6.4,size:.9,mood:'shy',miles:160,count:1,rare:true,note:'선배의 선배 때부터 전해 내려온다.',near:[[-71,150],[165,-30],[-187,250],[392,-40]]},
 {id:'bookking',isle:'dankook',name:'기말고사 대마왕',hp:14,pace:2.4,size:3.6,mood:'bold',miles:320,count:1,boss:true,note:'범위는 처음부터 끝까지라고 한다.',near:[[-91,-14]]},
 {id:'sweeper',isle:'future-city',name:'폭주 청소로봇',hp:2,pace:3.4,size:.6,mood:'calm',miles:16,count:5,note:'먼지보다 사람 양말을 더 좋아한다.',near:[[78,126],[40,-40],[236,-292]]},
 {id:'signal',isle:'future-city',name:'삐진 신호등',hp:3,pace:2.2,size:1.9,mood:'calm',miles:24,count:4,note:'아무도 초록불에 고맙다고 하지 않아서.',near:[[118,-60],[-148,262],[250,-240]]},
 {id:'vending',isle:'future-city',name:'배고픈 자판기',hp:3,pace:2.9,size:1.7,mood:'bold',miles:30,count:4,note:'동전을 하도 먹어서 배탈이 났다.',near:[[-170,96],[236,426],[500,-430]]},
 {id:'penguin',isle:'future-city',name:'황금 로봇펭귄',hp:3,pace:6.6,size:.9,mood:'shy',miles:180,count:1,rare:true,note:'박물관에서 탈출한 최초의 로봇.',near:[[60,-80],[-430,-34],[232,-264],[236,426]]},
 {id:'crusher',isle:'future-city',name:'공사장 대장 로봇',hp:16,pace:2.6,size:3.8,mood:'bold',miles:360,count:1,boss:true,note:'쉬는 날을 잊어버려서 화가 났다.',near:[[-148,290]]}
]
export const foeOf=(id:string)=>foes.find(f=>f.id===id)
export const restSeconds=(f:Foe)=>f.boss?150:f.rare?200:35
export type Mind={x:number,z:number,home:{x:number,z:number},hp:number,yaw:number,goal:number,stun:number,windup:number}
const near=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
/** One step of a monster's mind: which way it wants to go, how fast, and whether its bump lands now. */
export function think(f:Foe,m:Mind,me:{x:number,z:number},dt:number,random=Math.random){
 if(m.stun>0){m.stun-=dt;m.windup=0;return {go:0,yaw:m.yaw,bump:false}}
 const far=near(m,me),away=near(m,m.home),leash=f.boss?20:16
 if(f.mood==='bold'&&far<(f.boss?15:9)&&away<leash){
  const yaw=Math.atan2(me.x-m.x,me.z-m.z),reach=f.boss?2.7:1.5
  if(m.windup>0||far<reach){
   m.windup+=dt
   if(m.windup<(f.boss?.95:.7))return {go:0,yaw,bump:false}
   m.windup=0;m.stun=f.boss?1.5:1.2
   return {go:0,yaw,bump:far<reach+.5}
  }
  return {go:f.pace,yaw,bump:false}
 }
 m.windup=0
 if(f.mood==='shy'&&far<8){
  // Runs, but turns for home at the end of its patch, which is when you catch it.
  const out=Math.atan2(m.x-me.x,m.z-me.z),back=Math.atan2(m.home.x-m.x,m.home.z-m.z)
  return {go:f.pace,yaw:away>leash-2?back:out,bump:false}
 }
 m.goal-=dt
 if(m.goal<=0){m.goal=2+random()*4;m.yaw=away>7?Math.atan2(m.home.x-m.x,m.home.z-m.z):random()*Math.PI*2}
 return {go:m.goal%2<1.1?f.pace*.45:0,yaw:m.yaw,bump:false}
}
