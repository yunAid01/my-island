import {harbor} from './harbor.ts'
import {shops} from './high-street.ts'
import {tailorCenter} from './tailor-shop.ts'
import {garageCenter} from './village-garage.ts'
const port=harbor('home',0)
export const shopCrew={
 cafe:{name:'짱구',shop:'별콩 커피',x:shops[0].x+2.04,z:shops[0].z+1.69,y:.08,shirt:0xe75747,shorts:0xf7d46f,hair:0x302936,greetings:['어서 와! 오늘의 추천은 쿠키 두 개야.','라테 위에 까불이 얼굴 그려 줄까?','간식 시간이 제일 신나!']},
 furniture:{name:'철수',shop:'나뭇결 가구점',x:shops[1].x-2.22,z:shops[1].z+1.2,y:.25,shirt:0x5c9fd0,shorts:0xc98c50,hair:0x344d76,greetings:['가구의 크기부터 꼼꼼하게 살펴봐.','집에 딱 맞는 가구를 같이 골라 보자.','오늘도 진열장을 정리했어!']},
 tailor:{name:'유리',shop:'바늘꽃 옷집',x:tailorCenter.x+2.12,z:tailorCenter.z+1.93,y:.12,shirt:0xe5889d,shorts:0xa74d78,hair:0x9c453e,greetings:['오늘은 어떤 옷을 입어 볼까?','너에게 어울리는 색을 찾았어!','꾸익씨 패션쇼를 열고 싶어.']},
 supplies:{name:'맹구',shop:'섬 매점',x:port.x+5.55,z:port.start+13.46,y:port.y+.04,shirt:0x72b58e,shorts:0x638fc5,hair:0x538f8a,greetings:['조약돌과 과일을 진열했어. 천천히 골라 봐.','싱싱한 열매가 들어왔어.','낚시 가기 전에 지렁이 잊지 마.']},
 garage:{name:'훈이',shop:'탈것 차고',x:garageCenter.x+2.97,z:garageCenter.z+2.43,y:.13,shirt:0xeeb866,shorts:0x4b988a,hair:0x473a39,greetings:['차근차근 안전하게 출발하자!','자전거부터 타 봐도 좋아.','오늘도 탈것을 깨끗하게 닦아 뒀어.']}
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