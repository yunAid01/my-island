/** Local preview-only catalog. No production save ids, tokens or economy writes. */
export const previewCatalog = [
 {id:'city-bike',name:'동네 자전거',category:'자전거',price:0,speed:1.35,kind:'road',color:0x59aa9a,desc:'바구니를 달고 느긋한 산책'},
 {id:'road-bike',name:'로드 자전거',category:'자전거',price:250,speed:1.65,kind:'road',color:0xebb85d,desc:'얇은 바퀴와 드롭 핸들'},
 {id:'mountain-bike',name:'산악 자전거',category:'자전거',price:350,speed:1.45,kind:'road',color:0x658c63,desc:'두툼한 타이어와 흔들림 방지'},
 {id:'delivery-scooter',name:'배달 스쿠터',category:'오토바이',price:600,speed:1.7,kind:'road',color:0xeeac66,desc:'포근한 배달 상자'},
 {id:'classic-moto',name:'클래식 오토바이',category:'오토바이',price:800,speed:1.85,kind:'road',color:0x9b6cb3,desc:'둥근 헤드램프와 가죽 좌석'},
 {id:'sport-moto',name:'스포츠 오토바이',category:'오토바이',price:1100,speed:2,kind:'road',color:0xd95f60,desc:'낮은 카울과 투톤 차체'},
 {id:'mini-car',name:'꼬마 경차',category:'자동차',price:1500,speed:1.9,kind:'car',color:0xffb767,desc:'동글동글한 작은 도시 자동차'},
 {id:'sedan',name:'산책 세단',category:'자동차',price:1950,speed:2.1,kind:'car',color:0x80a6ca,desc:'넉넉한 실내와 차분한 차체'},
 {id:'suv',name:'모험 SUV',category:'자동차',price:2500,speed:2,kind:'car',color:0x83a36a,desc:'루프 캐리어로 소풍 준비'},
 {id:'sport-car',name:'별빛 스포츠카',category:'자동차',price:3200,speed:2.4,kind:'car',color:0xd97687,desc:'낮은 차체와 둥근 스포일러'},
 {id:'king-bear',name:'티버',category:'판타지',price:4300,speed:1.8,kind:'fantasy',color:0xc58c5e,desc:'폭신한 커다란 곰 인형과 안장'},
 {id:'king-dragon',name:'왕용용이',category:'판타지',price:7500,speed:2.45,kind:'fantasy',color:0x60b7a8,desc:'날갯짓하며 하늘 산책'},
 {id:'ufo',name:'달빛 UFO',category:'판타지',price:5400,speed:2.25,kind:'fantasy',color:0x826ebf,desc:'반딧불처럼 떠오르는 원반'},
 {id:'cute-mecha',name:'꾸익 탐사 로봇',category:'판타지',price:6800,speed:1.65,kind:'fantasy',color:0x7c9fbd,desc:'통통한 조종석과 커다란 발'},
 {id:'puff-crawler',name:'꽃밭 장식차',category:'전시 전용',price:0,speed:0,kind:'display',color:0x96a46c,desc:'무장하지 않은 정원 전시 모형'}
] as const
export type PreviewVehicle = (typeof previewCatalog)[number]
export type PreviewVehicleId = PreviewVehicle['id']
export const previewVehicle = (id: unknown): PreviewVehicle|undefined => previewCatalog.find(v=>v.id===id)
export type PreviewGarage = {miles:number,owned:PreviewVehicleId[],parked:PreviewVehicleId|undefined}
export const newPreviewGarage = ():PreviewGarage=>({miles:20000,owned:['city-bike'],parked:'city-bike'})
export function purchasePreviewVehicle(state:PreviewGarage,id:unknown):boolean{
 const v=previewVehicle(id)
 if(!v||v.kind==='display'||state.owned.includes(v.id)||!Number.isSafeInteger(state.miles)||state.miles<v.price)return false
 state.owned=[...state.owned,v.id]
 state.miles-=v.price
 return true
}
export function parkPreviewVehicle(state:PreviewGarage,id:unknown):boolean{
 const v=previewVehicle(id)
 if(!v||v.kind==='display'||!state.owned.includes(v.id))return false
 state.parked=v.id
 return true
}
