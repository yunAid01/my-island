import type {IsleId} from '../../travel/station-lines.ts'
import type {IslesLog} from './log.js'

export type RideId='bike'|'motorbike'|'car'|'scooter'|'cart'|'capsule'
/** top: metres a second. grip: how quickly it follows the wheel. pose: how the rider sits. */
export type Ride={id:RideId,name:string,miles:number,top:number,pull:number,turn:number,long:number,wide:number,pose:'bike'|'motorbike'|'car',seat:number,isle?:IsleId,note:string}
export const rides:readonly Ride[]=[
 {id:'bike',name:'자전거',miles:0,top:10.5,pull:5,turn:2.3,long:1.7,wide:.6,pose:'bike',seat:0,note:'언덕에서는 엉덩이를 들고!'},
 {id:'scooter',name:'통학 스쿠터',miles:480,top:15,pull:7,turn:2,long:1.9,wide:.7,pose:'motorbike',seat:.83,isle:'dankook',note:'정문에서 강의실까지 일 분. 바구니에 도시락도 쏙.'},
 {id:'cart',name:'캠퍼스 카트',miles:900,top:13,pull:6,turn:1.7,long:2.7,wide:1.5,pose:'car',seat:.86,isle:'dankook',note:'줄무늬 지붕 아래에서 즐기는 캠퍼스 드라이브.'},
 {id:'capsule',name:'캡슐카',miles:1400,top:19,pull:9,turn:1.75,long:2.6,wide:1.5,pose:'car',seat:.72,isle:'future-city',note:'동글동글한 한 사람용 미래 차. 주차는 반 칸이면 충분.'},
 {id:'motorbike',name:'내 오토바이',miles:0,top:18,pull:9,turn:1.9,long:2.2,wide:.8,pose:'motorbike',seat:0,note:'꾸익섬 차고에서 타고 온 오토바이.'},
 {id:'car',name:'내 자동차',miles:0,top:19,pull:8,turn:1.6,long:3,wide:1.8,pose:'car',seat:0,note:'꾸익섬 차고에서 타고 온 자동차.'}
]
export const rideOf=(id:string)=>rides.find(r=>r.id===id)
export const ownsRide=(log:IslesLog,garage:readonly string[],r:Ride)=>r.id==='bike'||(r.isle?!!log['ride.'+r.id]:garage.includes(r.id))
