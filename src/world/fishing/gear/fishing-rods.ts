export const rods=[
 {id:'basic',name:'기본 대나무 낚싯대',cost:0,window:0,rare:.00,precision:.000},
 {id:'river',name:'물결 낚싯대',cost:180,window:.18,rare:.02,precision:.002},
 {id:'ocean',name:'푸른바다 낚싯대',cost:480,window:.36,rare:.045,precision:.006},
 {id:'star',name:'별빛 낚싯대',cost:1100,window:.54,rare:.08,precision:.010},
 {id:'willow',name:'버들 유연 낚싯대',cost:320,window:.27,rare:.03,precision:.004},
 {id:'coral',name:'산호 탄력 낚싯대',cost:780,window:.45,rare:.06,precision:.008},
 {id:'comet',name:'은하 명인 낚싯대',cost:2400,window:.72,rare:.12,precision:.014},
 {id:'lava',name:'흑요석 내열 낚싯대',cost:650,window:.42,rare:.055,precision:.007}
] as const
export type Rod=typeof rods[number]['id']
export type RodRack={owned:Rod[],equipped:Rod}
type Wallet={miles:number,rodRack?:RodRack}
const isRod=(id:unknown):id is Rod=>rods.some(rod=>rod.id===id)
export function validRods(value:unknown):value is RodRack{
 const v=value as RodRack
 return !!v&&typeof v==='object'&&Object.keys(v).length===2&&Array.isArray(v.owned)&&v.owned.length<=rods.length-1&&
  new Set(v.owned).size===v.owned.length&&v.owned.every(id=>id!=='basic'&&isRod(id))&&
  isRod(v.equipped)&&(v.equipped==='basic'||v.owned.includes(v.equipped))
}
export const ownsRod=(home:Wallet,id:Rod)=>id==='basic'||!!home.rodRack?.owned.includes(id)
export function buyRod(home:Wallet,id:Rod,localLavaShop=false){
 if(id==='lava'&&!localLavaShop)return false
 const rod=rods.find(r=>r.id===id)
 if(!rod||ownsRod(home,id)||!Number.isSafeInteger(home.miles)||home.miles<rod.cost)return false
 const rack=home.rodRack??{owned:[],equipped:'basic'} as RodRack
 home.miles-=rod.cost;home.rodRack={owned:[...rack.owned,id],equipped:id}
 return true
}
export function equipRod(home:Wallet,id:Rod){
 if(!isRod(id)||!ownsRod(home,id))return false
 home.rodRack={owned:home.rodRack?.owned??[],equipped:id}
 return true
}
export const equippedRod=(home:Wallet)=>rods.find(r=>r.id===home.rodRack?.equipped)??rods[0]
export const rodWindow=(home:Wallet)=>equippedRod(home).window
export const rodSpec=(id:Rod)=>rods.find(r=>r.id===id)??rods[0]
export const rodRareBonus=(id:Rod)=>rodSpec(id).rare
// Tier text derives from the same price-rank capability used by fishRequirement.
export const rodLandmarkTier=(id:Rod)=>id==='lava'?'용암 물길 전용':rodSpec(id).cost>=rodSpec('comet').cost?'초대형 희귀어':rodSpec(id).cost>=rodSpec('star').cost?'대형 희귀어':'일반·기본 희귀어'
