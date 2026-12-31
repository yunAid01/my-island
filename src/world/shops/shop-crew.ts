import {harbor} from '../harbor/harbor.ts'
import {shops} from '../plaza/high-street.ts'
import {tailorCenter} from './tailor-shop.ts'
import {garageCenter} from '../vehicles/village-garage.ts'
const port=harbor('home',0)
export const shopCrew={
 cafe:{name:'모카',animal:'raccoon',shop:'별콩 커피',x:shops[0].x+2.04,z:shops[0].z+1.69,y:.08,greetings:['어서 와! 앞치마의 커피 자국은 못 본 걸로 해 줘.','라테 위에 까불이 얼굴 그려 줄까?','컵은 세 번씩 씻어 뒀어. 습관이거든!']},
 furniture:{name:'또각',animal:'beaver',shop:'나뭇결 가구점',x:shops[1].x-2.22,z:shops[1].z+1.2,y:.25,greetings:['가구의 크기부터 꼼꼼하게 살펴봐.','이 서랍장, 못 하나 없이 짜 맞춘 거야.','연필이 어디 갔더라… 아, 귀 뒤에 있었네.']},
 tailor:{name:'바늘이',animal:'hedgehog',shop:'바늘꽃 옷집',x:tailorCenter.x+2.12,z:tailorCenter.z+1.93,y:.12,greetings:['오늘은 어떤 옷을 입어 볼까?','너에게 어울리는 색을 찾았어!','바늘 걱정은 마. 내 가시만큼 잘 챙기니까.']},
 supplies:{name:'도토',animal:'squirrel',shop:'섬 매점',x:port.x+5.55,z:port.start+13.46,y:port.y+.04,greetings:['볼에 든 건 도토리야. 파는 거 아니고!','싱싱한 열매가 들어왔어. 천천히 골라 봐.','겨울 준비는 미리미리 하는 게 좋아.']},
 garage:{name:'고글',animal:'mole',shop:'탈것 판매장',x:garageCenter.x+2.97,z:garageCenter.z+2.43,y:.13,greetings:['차근차근 안전하게 출발하자!','자전거부터 타 봐도 좋아.','땅속 길도, 땅 위 길도 내가 잘 알지.']}
} as const
export type ShopCrewKey=keyof typeof shopCrew
export function shopGreeting(key:ShopCrewKey,visit:number){
 const d=shopCrew[key]
 return d.name+' 점장 · '+d.greetings[((Math.floor(visit)%d.greetings.length)+d.greetings.length)%d.greetings.length]
}
// A public interaction spot on the unobstructed pier next to the provisions kiosk.
export function nearSupplies(x:number,z:number){
 return Math.abs(x-port.x)<1.45&&Math.abs(z-(port.start+13.3))<1.15
}