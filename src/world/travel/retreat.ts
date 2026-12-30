import type {Region} from '../land/terrain.ts'
import type {Settlement} from '../land/settlement.ts'

type Island=Exclude<Region,'home'>
type Place={villa:string,crop:string,dungeon:string,seconds:number,color:number,accent:number}
export const retreats:Record<Island,Place>={
 lava:{villa:'현무암 온천집',crop:'불꽃고추',dungeon:'흑요석 갱도',seconds:24,color:0xbb4837,accent:0xffb84d},
 sky:{villa:'구름 위 풍차집',crop:'솜구름콩',dungeon:'바람의 회랑',seconds:18,color:0x5c9bbe,accent:0xffedbc},
 ice:{villa:'눈꽃 산장',crop:'서리딸기',dungeon:'푸른 빙하 동굴',seconds:28,color:0x6679b4,accent:0xaff8f3},
 amazon:{villa:'덩굴 나무집',crop:'밀림망고',dungeon:'물안개 신전',seconds:26,color:0x358367,accent:0xffbd59},
 deep:{villa:'산호 등대집',crop:'진주포도',dungeon:'난파선 화물칸',seconds:30,color:0x466a97,accent:0xff9688},
 desert:{villa:'오아시스 별장',crop:'모래멜론',dungeon:'모래시계 지하묘실',seconds:22,color:0xc17445,accent:0x69dac4},
 squirrel:{villa:'도토리 다락집',crop:'꿀밤호박',dungeon:'거목 뿌리굴',seconds:20,color:0x99583c,accent:0xf6cb68},
 moon:{villa:'별빛 관측소',crop:'달빛복숭아',dungeon:'운석 분화구',seconds:32,color:0x7865aa,accent:0xffcee3}
}
export const retreatPrice={wood:3,miles:60} as const
export const retreatRewards={gift:15,win:20} as const
export type Retreat={built:boolean,style:number,planted:number,watered:number,stock:number,wins:number}
export type RetreatAction='build'|'style'|'plant'|'water'|'harvest'|'gift'|'win'

const empty:Retreat={built:false,style:0,planted:0,watered:0,stock:0,wins:0}
const natural=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
function record(v:unknown):v is Record<string,unknown>{
 if(v===null||typeof v!=='object')return false
 const proto=Object.getPrototypeOf(v)
 return proto===Object.prototype||proto===null
}
function valid(v:unknown):v is Retreat{
 if(!record(v)||Reflect.ownKeys(v).length!==6)return false
 const {built,style,planted,watered,stock,wins}=v
 return typeof built==='boolean'&&natural(style)&&style<3&&(built||style===0)&&
  natural(stock)&&natural(wins)&&natural(planted)&&natural(watered)&&
  (watered===0||planted>0&&watered>=planted)
}
export function validRetreats(raw:unknown):raw is Partial<Record<Island,Retreat>>{
 return record(raw)&&Reflect.ownKeys(raw).every(id=>typeof id==='string'&&Object.hasOwn(retreats,id)&&valid(raw[id]))
}
export function retreatState(raw:unknown=null):Retreat{
 return {...(valid(raw)?raw:empty)}
}

export function retreatStage(s:Retreat,id:Island,now:number){
 if(!s.planted)return 'empty'
 if(!s.watered)return 'seed'
 return now-s.watered>=1000*retreats[id].seconds?'ripe':'growing'
}

export function retreatAct(s:Retreat,id:Island,action:RetreatAction,now:number,home:Settlement):string{
 if(!Object.hasOwn(retreats,id)||!valid(s))return '섬 기록을 다시 확인해 줘.'
 if(!natural(now)||!now)return '시계를 확인해 줘.'
 const full='더 담을 자리가 없어.'
 switch(action){
  case 'build':{
   if(s.built)return '이미 별장이 있어.'
   const {wood,miles}=retreatPrice
   if(home.wood<wood||home.miles<miles)return '별장을 지으려면 목재 '+wood+'개와 '+miles+'마일이 필요해.'
   home.wood-=wood
   home.miles-=miles
   s.built=true
   break
  }
  case 'style':
   if(!s.built)return '먼저 별장을 지어 줘.'
   s.style=(s.style+1)%3
   break
  case 'plant':
   if(s.planted)return '이미 심어 둔 작물이 있어.'
   s.planted=now
   break
  case 'water':
   if(!s.planted)return '먼저 씨앗을 심어 줘.'
   if(s.watered)return '이미 물을 줬어.'
   if(now<s.planted)return '잠시 뒤에 물을 줘.'
   s.watered=now
   break
  case 'harvest':
   if(!s.planted)return '먼저 씨앗을 심어 줘.'
   if(!s.watered)return '물이 필요해. 물을 줘 볼까?'
   if(retreatStage(s,id,now)!=='ripe')return '조금 더 자라야 해.'
   if(!natural(s.stock+1))return full
   s.stock++
   s.planted=s.watered=0
   break
  case 'gift':case 'win':{
   const miles=home.miles+retreatRewards[action]
   if(!natural(miles))return full
   if(action==='gift'){
    if(!s.stock)return '이 섬에서 작물을 수확하면 주민에게 선물할 수 있어.'
    s.stock--
   }else{
    if(!natural(s.wins+1))return full
    s.wins++
   }
   home.miles=miles
   break
  }
  default:return '할 일을 다시 골라 줘.'
 }
 return ''
}
