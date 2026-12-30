import type {Interior,Stand} from '../shops/shop-interiors.ts'
import type {Helper} from '../plaza/plaza-gardens.ts'

// The aquarium indoors: a long entrance hall of jellyfish and little coves,
// the glass tunnel through the reef, and the great tank at the far end.
export const aquariumHelpers:readonly Helper[]=[
 {id:'who0',animal:'penguin',name:'펭도리',x:-6.1,z:8.6,turn:.5,hat:'cap',talk:['우리 사촌들이야! 줄 서는 건 내가 가르쳤어.','간식은 하루 세 번. 네 번째는 비밀이야.','미끄럼틀은 배로 타는 거야. 슝!']},
 {id:'who1',animal:'raccoon',name:'반짝이',x:6.1,z:8.6,turn:-.5,hat:'lamp',talk:['해마는 꼬리로 손을 잡아. 귀엽지?','정원장어는 부끄럼쟁이야. 살살 다가가.','유리는 하루에 백 번 닦아. 봐, 네 얼굴도 보여!']},
 {id:'who2',animal:'gull',name:'끼룩이',x:0,z:12.6,turn:0,hat:'flowers',talk:['해파리는 뇌가 없대. 그런데도 저렇게 우아해!','여기선 물고기를 안 먹기로 약속했어. 정말이야.','불을 끄면 해파리 네 마리가 네 가지 색으로 빛나.']},
 {id:'who3',animal:'mole',name:'깊은이',x:-7.4,z:-6.3,turn:.5,hat:'lamp',talk:['심해는 땅속이랑 비슷해. 깜깜하고 조용하지.','초롱아귀 불은 만지지 마. 놀라거든.','고래상어 지나간다! 입 벌릴 때 잘 봐.']}
]
const spot=(id:string,label:string|undefined,x:number,z:number,w:number,d:number):Stand=>({id,...(label?{label}:{}),x,z,w,d})
export const aquariumHall:Interior={name:'꾸익 아쿠아리움',keeper:'해달이',x:12,z:19,stands:[
 spot('keeper','해달이에게 물고기 기증하기',-7.8,15.2,1.75,1.05),spot('touch','불가사리 만져 보기',7.8,15.2,1.65,1.1),
 spot('sea',undefined,-6.85,-.3,5.15,3.5),spot('sea',undefined,6.85,-.3,5.15,3.5),spot('main','메인 수조 크게 보기',0,-8.5,12,1.1),
 spot('penguins','펭귄 얼음마을 보기',-9.3,8.4,2.5,2.6),spot('horses','해마와 정원장어 보기',9.3,8.4,2.5,2.6),
 ...([[-3.3,10.4],[3.3,10.4],[-3.3,6.6],[3.3,6.6]] as const).map(([x,z],i)=>spot('jelly'+i,'빛나는 해파리 보기',x,z,.95,.95)),
 spot('deep','심해 수조 들여다보기',-10.2,-5.5,1.1,1.0),spot('pearl','진주조개 수조 보기',10.2,-5.5,1.1,1.0),
 ...aquariumHelpers.map(({id,name,x,z})=>spot(id,name+'에게 말 걸기',x,z,.42,.4))]}
const looks:Record<string,readonly string[]>={
 touch:['말랑말랑! 불가사리가 손가락을 꼭 잡았어.','소라게가 집을 고르는 중이야. 쉿!','물이 시원해. 손끝에 물결이 간질간질해.'],
 penguins:['펭귄들이 뒤뚱뒤뚱 줄지어 걸어가요!','풍덩! 물에 들어가면 날아가는 것처럼 빨라요.','아기 펭귄이 이쪽을 보고 날개를 흔들었어요.'],
 horses:['해마 두 마리가 꼬리를 꼭 잡고 춤춰요.','정원장어가 쏙! 모래에서 머리만 내밀었어요.','아빠 해마 배가 볼록해요. 아기들이 들어 있대요.'],
 jelly0:['분홍 해파리가 둥실둥실, 풍선 같아요.'],jelly1:['하늘빛 해파리가 숨을 쉬듯 반짝여요.'],jelly2:['보랏빛 해파리의 리본 다리가 살랑살랑.'],jelly3:['황금빛 해파리! 작은 등불 같아요.'],
 deep:['깜깜한 물속에 불빛 하나… 초롱아귀예요!','심해 유리오징어가 별처럼 반짝여요.'],
 pearl:['조개가 천천히 입을 열었어요. 커다란 진주예요!','진주는 조개가 몇 년씩 품어 만든대요.']
}
const visits=new Map<string,number>()
export function hallNote(id:string){
 const who=aquariumHelpers.find(h=>h.id===id),list=who?.talk??looks[id];if(!list)return
 const n=visits.get(id)??0;visits.set(id,n+1);return (who?who.name+': ':'')+list[n%list.length]!
}
