import {cast,initiallyKnown,type ResidentId} from './living-cast.ts'
import type {CampusWeather} from '../../sky/campus-time.ts'
export type Context={day:number,hour:number,weather:'clear'|'cloud'|'rain'|'snow'|'unknown',place:string,activity:string}
const dayMs=86_400_000,hourMs=3_600_000
export function contextAt(ms:number,weather:CampusWeather|null,place='',activity=''):Context{
 const h=((ms+9*hourMs)%dayMs+dayMs)%dayMs/hourMs,code=weather?.code??-1
 return {day:Math.floor((ms+4*hourMs)/dayMs),hour:h,weather:code<0?'unknown':(code>=71&&code<=77||code===85||code===86)?'snow':code>=51&&code<=67||code>=80&&code<=82||code>=95?'rain':code===0?'clear':'cloud',place,activity}
}
export function livingHash(text:string){let hash=2166136261;for(const char of text){hash=Math.imul(hash^char.charCodeAt(0),16777619)}return hash>>>0}
const timeLine=(hour:number)=>hour<5?'아직 별이 잠들지 않았어.':hour<11?'좋은 아침!':hour<15?'점심때가 되었네.':hour<19?'노을이 기다려져.':'오늘 하루도 수고했어.'
const weatherLines:Record<Context['weather'],readonly string[]>={
 clear:['햇살이 좋은 날이네.','하늘이 맑다!'],cloud:['구름 사이로 빛이 비치네.','오늘 구름 모양을 구경하자.'],
 rain:['빗소리 들으며 잠깐 쉬자.','비가 그치면 산책하자.'],snow:['눈 위에 조그만 발자국이 생겼어.','눈송이가 반짝이네.'],unknown:[]
}
const activityLines:Record<string,string>={
 run:'호흡부터 맞추고 뛰자.',stretch:'천천히 몸을 풀자.',fish:'찌가 흔들리는지 살펴봐.',swim:'물가에서 준비운동하고 놀자.',
 picnic:'자리를 펴고 간식을 나누자.',campfire:'모닥불 앞에 앉아 오늘 이야기를 하자.',train:'기차 출발 전에 승강장부터 확인하자.',
 shop:'오늘은 어떤 물건이 들어왔을까?',sea:'바닷바람을 쐬니 마음이 편해.',pond:'수면에 구름이 비치네.',home:'집에 오니 한결 편하다.',
 street:'가게 앞을 따라 천천히 걸어 보자.',alley:'골목에서 좋은 냄새가 나네.',pool:'튜브 띄우고 천천히 즐기자.'
}
const personality:Record<ResidentId,string>={
 jiwon:'낚싯대 챙겨 갈래?',yejin:'이 풍경, 그림으로 남길까?',kang:'좋은 장면은 사진에 담아 두자.', 'park-pup':'커피 한 모금 하고 천천히. 하암.',
 min:'오늘은 여왕님이 사진을 골라 줄게!',hyoseon:'간식도 가져가야지양!',hyerin:'시루도 좋아하겠당!',jinju:'언니랑 잠깐 수다 떨자.',
 taeyoung:'그래 .. 쉬엄쉬엄 가자.....',beomjin:'우리 속도로, 같이 완주!',seoyeon:'호흡 맞춰서, 하나 둘!',
 chicken:'끝나면 바삭한 간식으로!',toast:'따뜻한 빵처럼 포근한 날이네.',spoon:'이거 협동 모드 같네!',peace:'새로운 실험 시작! 메롱!',
 produce:'이런 날에는 밭도 기분이 좋구나.',orchard:'쉬었다 가세요, 과일 냄새도 좋죠?',fish:'바람 방향부터 보고 가자.'
}
export function contextualLine(id:ResidentId,c:Context,seed='home',variation=0){
 const observations=[timeLine(c.hour),...weatherLines[c.weather],activityLines[c.activity],activityLines[c.place]].filter((v):v is string=>!!v)
 const n=(livingHash(seed+'/'+id+'/'+c.day+'/'+Math.floor(c.hour*2))+variation)>>>0
 return observations[n%observations.length]+' '+personality[id]
}
export type LivingRemark={id:ResidentId,text:string}
export function contextualMeeting(ids:readonly ResidentId[],c:Context,stage?:number,seed='home'):readonly LivingRemark[]{
 const pair=[...new Set(ids)].slice(0,5),a=pair[0],b=pair[1];if(!a||!b)return []
 const acquaintance=stage??(initiallyKnown(a,b)?3:0)
 if(acquaintance<2)return [{id:a,text:'안녕하세요! 저는 '+cast[a][0]+'이에요. '+cast[a][1]+' 좋아하세요?'},
  {id:b,text:'반가워요. 저는 '+cast[b][0]+'이에요. '+cast[b][1]+'도 한번 같이 해요.'},
  ...pair.slice(2).map(id=>({id,text:'저는 '+cast[id][0]+'이에요. 같이 구경할까요?'}))]
 return pair.map((id,index)=>({id,text:contextualLine(id,c,seed,index)}))
}
