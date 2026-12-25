// 미래도시: a walkable district about the size of an expedition island.
// North is the elevated rail line and the central station; south is the sea.
// Pure layout and story rules; the scene draws exactly these footprints.

export type BlockKind='tower'|'office'|'apartment'|'shop'|'cafe'|'archive'|'dome'
// face: which side the entrance looks at (+1 south, -1 north toward the lane).
export type Block={name:string,kind:BlockKind,x:number,z:number,w:number,d:number,h:number,color:number,face?:1|-1}

export const cityBounds={minX:-60,maxX:60,minZ:-37,maxZ:50} as const
export const cityStation={x:0,z:-42,w:24,d:9} as const
export const cityPlaza={x:0,z:-30,w:26,d:12} as const
export const cityPlazaFountain={x:0,z:-29,r:2.4} as const
export const cityLake={x:38,z:-3,rx:11,rz:5.5} as const
// A footbridge crosses the lake north to south; its deck is walkable.
export const cityBridge={x:33,half:1.1} as const
export const cityLookout={x:42,z:46.5,r:2.6} as const
export const cityRoads={avenue:-20,street:14,spine:0,half:3} as const
export const cityRail={z:-49.5} as const

export const cityBlocks:readonly Block[]=[
 {name:'하늘빛 타워',kind:'tower',x:-46,z:-30,w:10,d:9,h:24,color:0x6f9fc0},
 {name:'꿈결 오피스',kind:'office',x:-28,z:-30,w:12,d:9,h:14,color:0x8fb3c7},
 {name:'반짝 연구소',kind:'office',x:28,z:-30,w:12,d:9,h:16,color:0x9cc3c0},
 {name:'구름 타워',kind:'tower',x:46,z:-30,w:10,d:9,h:28,color:0x7c94c4},
 {name:'로봇 베이커리',kind:'shop',x:-52,z:-10,w:9,d:8,h:7,color:0xf0c48e},
 {name:'별사탕 문구',kind:'shop',x:-41,z:-10,w:9,d:8,h:6,color:0xe9a3a8},
 {name:'꿈 상점',kind:'shop',x:-30,z:-10,w:9,d:8,h:8,color:0xb8a5dc},
 {name:'레트로 장난감',kind:'shop',x:-19,z:-10,w:9,d:8,h:6.5,color:0x9fd0b4},
 {name:'구름 카페',kind:'cafe',x:-52,z:4,w:9,d:8,h:5.5,color:0xf5e2c4,face:-1},
 {name:'꾸익 우체국',kind:'shop',x:-41,z:4,w:9,d:8,h:7,color:0xe57f6e,face:-1},
 {name:'달빛 서점',kind:'shop',x:-30,z:4,w:9,d:8,h:7.5,color:0x8aa0c9,face:-1},
 {name:'파도 카페',kind:'cafe',x:-19,z:4,w:9,d:8,h:5.5,color:0x8fd2d6,face:-1},
 {name:'미래 시청',kind:'office',x:8.5,z:-6,w:7,d:9,h:12,color:0xd9cbb4},
 {name:'하늘 온실',kind:'dome',x:21,z:-10,w:8,d:8,h:7,color:0xbfe8df},
 {name:'중앙 기록관',kind:'archive',x:-28,z:27,w:16,d:12,h:11,color:0xe8d8bd},
 {name:'바람 아파트',kind:'apartment',x:-50,z:26,w:10,d:12,h:16,color:0xd7a89c},
 {name:'노을 카페',kind:'cafe',x:-11,z:24,w:8,d:8,h:6,color:0xf2b38c},
 {name:'햇살 아파트',kind:'apartment',x:14,z:26,w:10,d:12,h:14,color:0xf1d48f},
 {name:'별빛 아파트',kind:'apartment',x:30,z:26,w:10,d:12,h:18,color:0x9db7d8},
 {name:'바다 호텔',kind:'office',x:47,z:26,w:12,d:12,h:20,color:0x86c3c9}
]

const inBlock=(b:Block,x:number,z:number,m=.4)=>Math.abs(x-b.x)<b.w/2+m&&Math.abs(z-b.z)<b.d/2+m
export function inLake(x:number,z:number){
 return ((x-cityLake.x)/cityLake.rx)**2+((z-cityLake.z)/cityLake.rz)**2<1
}
export function districtClear(x:number,z:number){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 if(x<=cityBounds.minX||x>=cityBounds.maxX||z<=cityBounds.minZ||z>=cityBounds.maxZ)return false
 if(Math.hypot(x-cityPlazaFountain.x,z-cityPlazaFountain.z)<cityPlazaFountain.r)return false
 if(Math.hypot(x-cityLookout.x,z-cityLookout.z)<cityLookout.r)return false
 if(inLake(x,z)&&Math.abs(x-cityBridge.x)>=cityBridge.half)return false
 return !cityBlocks.some(b=>inBlock(b,x,z))
}

export function districtAt(x:number,z:number){
 if(z<-24&&Math.abs(x)<14)return '중앙역 광장'
 if(z<-17)return '업무 지구'
 if(z>=38)return '해변 산책로'
 if(z>=16)return '기록관 주택가'
 if(x<-12)return '시장 골목'
 if(x>14)return '하늘 정원'
 return '중심가'
}

// The commuter train runs out of the haze at 16 m/s, brakes at 1 m/s² to
// stop centred on the platform, dwells 20 s with its doors open, pulls
// away at 0.9 m/s² and runs on into the haze at the far end.
const rail={speed:16,brake:1,accel:.9,dwell:20,reach:300}
const railPhases=(()=>{
 const {speed:V,brake:b,accel:a,dwell,reach:X}=rail,db=V*V/(2*b),da=V*V/(2*a)
 const cruiseIn=(X-db)/V,braking=V/b,pulling=V/a,cruiseOut=(X-da)/V
 return {db,da,cruiseIn,braking,pulling,cruiseOut,period:cruiseIn+braking+dwell+pulling+cruiseOut}
})()
export function districtRailMotion(t:number){
 const {speed:V,brake:b,accel:a,dwell,reach:X}=rail,{db,da,cruiseIn,braking,pulling,period}=railPhases
 let u=(t%period+period)%period
 if(u<cruiseIn)return {x:-X+V*u,speed:V,doorsOpen:false}
 u-=cruiseIn
 if(u<braking)return {x:-db+V*u-b*u*u/2,speed:V-b*u,doorsOpen:false}
 u-=braking
 if(u<dwell)return {x:0,speed:0,doorsOpen:u>1.5&&u<dwell-2.5}
 u-=dwell
 if(u<pulling)return {x:a*u*u/2,speed:a*u,doorsOpen:false}
 u-=pulling
 return {x:da+V*u,speed:V,doorsOpen:false}
}
export const districtRail=(t:number)=>districtRailMotion(t).x

// Story: the city studies the islands' split and keeps the old continent map.
type Voice=readonly [role:string,line:string,reply:string]
export const cityStory={
 intro:'섬과 섬 사이에 철길을 놓겠다고 밤낮으로 다리를 설계하는 도시. 시장 골목은 늘 시끌벅적하고, 하늘 정원 유리 지붕에는 오후 햇빛이 고인다. 그런데 기록관에 있던 옛 대륙 지도가 찢어져 조각들이 동네 여기저기로 흩어졌다.',
 voices:[
  ['역무원 로봇 띠리','띠리리! 미래도시 중앙역입니다. 내리실 때 발밑 조심하세요.','기록관장님이 요즘 한숨만 쉬세요. 옛 지도가 찢어졌거든요.'],
  ['꿈 상인 모아','오늘 꿈은 어떤 맛으로 드릴까요?','시장 골목 상자 속에서 반짝이는 조각을 찾았어요.'],
  ['정원사 로로','여기 꽃은 해 지면 꽃잎에 불이 들어와. 물은 꼭 낮에 줘야 하고.','연못 다리 밑에 웬 종이가 걸려 있더라고.'],
  ['등대지기 해미','저기 수평선에 콩알만 한 게 꾸익섬이에요.','할머니가 그러는데, 옛날엔 저기까지 걸어서 갔대요.']
 ] as readonly [Voice,Voice,Voice,Voice]
}

export type StopId='station'|'market'|'garden'|'seaside'|'archive'
export type Stop={id:StopId,who:string,x:number,z:number,yaw:number}
export const cityStops:readonly Stop[]=[
 {id:'station',who:'역무원 로봇 띠리',x:5.5,z:-33,yaw:-Math.PI/2},
 {id:'market',who:'꿈 상인 모아',x:-30,z:-3,yaw:0},
 {id:'garden',who:'정원사 로로',x:38,z:6.2,yaw:0},
 {id:'seaside',who:'등대지기 해미',x:36,z:45,yaw:Math.PI},
 {id:'archive',who:'기록관장 부엉',x:-28,z:35.4,yaw:0}
]
export const stopNear=(x:number,z:number,reach=2.4)=>cityStops.find(s=>Math.hypot(s.x-x,s.z-z)<reach)
const pieceStops=['market','garden','seaside'] as const
const pieceLine:Record<(typeof pieceStops)[number],string>={
 market:'어머, 이거 찾으러 왔구나? 상자 정리하다 나왔어. 옛날 장터 골목이 그려져 있더라.',
 garden:'다리 밑에 걸려 있던 거야. 좀 젖었는데, 숲이랑 강이 이어져 있는 게 보이지?',
 seaside:'바람에 날아와서 등대 난간에 붙어 있었어요. 봐요, 꾸익섬까지 다리가 그려져 있어요!'
}

// Progress for one visit to the city: three pieces, then the archive map.
export class CityTour{
 private found=new Set<string>()
 private finished=false
 pieces(){return this.found.size}
 has(id:StopId){return this.found.has(id)}
 complete(){return this.finished}
 goal(){
  if(this.finished)return '옛 대륙 지도 완성!'
  if(this.found.size===pieceStops.length)return '지도 조각 3/3 · 중앙 기록관으로 가져가기'
  return '지도 조각 '+this.found.size+'/3 · 시장 골목, 하늘 정원, 해변 전망대'
 }
 talk(id:StopId){
  const who=cityStops.find(s=>s.id===id)!.who
  if(id==='station'){
   const line=this.finished?'기록관장님이 웃으시는 거 처음 봤어요. 다음 열차도 정시 출발입니다, 띠리리.'
    :this.found.size===3?'조각을 다 모으셨네요! 기록관은 남쪽 끝, 둥근 지붕 건물이에요.'
    :'찢어진 지도 조각이 시장 골목, 하늘 정원, 해변 전망대 쪽에 떨어져 있대요. 혹시 지나가시면 주워 주실래요?'
   return {who,line,gained:false,done:false}
  }
  if(id==='archive'){
   if(this.finished)return {who,line:'지도는 저기 가운데 벽에 걸어 뒀단다. 저 길 따라 언젠가 다리를 놓아야지.',gained:false,done:true}
   if(this.found.size<3)return {who,line:'부엉… 조각이 3개는 있어야 맞춰 보지. 지금 '+this.found.size+'개 가져왔구나.',gained:false,done:false}
   this.finished=true
   return {who,line:'딱 맞는구나! 섬들이 다 붙어 있던 시절 길이야. 고맙다, 꼬마 여행자.',gained:false,done:true}
  }
  const gained=!this.found.has(id)
  this.found.add(id)
  const line=gained?pieceLine[id]+' ('+this.found.size+'/3)':'조각은 이미 챙겼지요? 기록관장 부엉이 기다리고 있어요.'
  return {who,line,gained,done:false}
 }
}

// Follow camera: the usual offset is (5,10,10) from the player. Shorten it
// until the eye is clear of every building, so walls never fill the view.
export function insideBlock(x:number,z:number,y:number,m=.6){
 return cityBlocks.some(b=>y<b.h+3&&inBlock(b,x,z,m))
}
export function cameraOffset(x:number,z:number){return cameraView(x,z).k}
// Prefer the usual angle, pulled in a little; in tight lanes rise over the
// rooftops rather than pressing against the player; steep views come last.
export function cameraView(x:number,z:number){
 const clear=(dx:number,dy:number,dz:number)=>!insideBlock(x+dx,z+dz,dy,.6)
 for(const side of [1,-1])for(let k=1;k>=.7;k-=.05)if(clear(5*k*side,10*k,10*k))return {dx:5*k*side,dy:10*k,dz:10*k,k:+k.toFixed(2)}
 for(const [dx,dy,dz] of [[2,14,5],[-2,14,5],[0,15,3]] as const)if(clear(dx,dy,dz))return {dx,dy,dz,k:.5}
 for(const side of [1,-1])for(let k=.65;k>=.45;k-=.05)if(clear(5*k*side,10*k,10*k))return {dx:5*k*side,dy:10*k,dz:10*k,k:+k.toFixed(2)}
 for(const [dx,dz] of [[0,1.2],[0,-1.2],[1.2,0],[-1.2,0]] as const)if(clear(dx,14,dz))return {dx,dy:14,dz,k:.3}
 return {dx:0,dy:32,dz:.3,k:.3}
}
