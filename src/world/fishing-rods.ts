export const rods=[
 {id:'basic',name:'기본 대나무 낚싯대',cost:0,window:0},
 {id:'river',name:'물결 낚싯대',cost:180,window:.18},
 {id:'ocean',name:'푸른바다 낚싯대',cost:480,window:.36},
 {id:'star',name:'별빛 낚싯대',cost:1100,window:.54}
] as const
export type Rod=typeof rods[number]['id']
export type RodRack={owned:Rod[],equipped:Rod}
type Wallet={miles:number,rodRack?:RodRack}
const isRod=(id:unknown):id is Rod=>rods.some(rod=>rod.id===id)
export function validRods(value:unknown):value is RodRack{
 const v=value as RodRack
 return !!v&&typeof v==='object'&&Object.keys(v).length===2&&Array.isArray(v.owned)&&v.owned.length<=3&&
  new Set(v.owned).size===v.owned.length&&v.owned.every(id=>id!=='basic'&&isRod(id))&&
  isRod(v.equipped)&&(v.equipped==='basic'||v.owned.includes(v.equipped))
}
export const ownsRod=(home:Wallet,id:Rod)=>id==='basic'||!!home.rodRack?.owned.includes(id)
export function buyRod(home:Wallet,id:Rod){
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
export const rodWindow=(home:Wallet)=>rods.find(r=>r.id===home.rodRack?.equipped)?.window??0