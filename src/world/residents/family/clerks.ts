import {nearPoints} from '../../land/near.ts'
import {fishMarketSite,nearFishMarket} from '../../fishing/market/fish-market.ts'
import {nearOrchardStall,nearProduce,orchardStall,produceSite} from '../../farming/produce-market.ts'

// Three clerks keep the markets by the harbour. They always mind their
// own shop, so no save or message ever mentions them.
export type ClerkId='produce'|'orchard'|'fish'
export type Clerk={id:ClerkId,name:string,shop:string,x:number,z:number,yaw:number,ask:string,buy:string,near:(x:number,z:number)=>boolean}
export const clerks:readonly Clerk[]=[
 {id:'produce',name:'박사장',shop:'농산물 시장',x:produceSite.x-1.55,z:produceSite.z+2.6,yaw:.12,near:nearProduce,ask:'어이구, 왔는가! 얘기 좀 하다 갈래? 아님 뭐 살래?',buy:'작물·씨앗 볼래'},
 {id:'orchard',name:'서여사',shop:'과수원 시장',x:orchardStall.x-1.25,z:orchardStall.z+2.05,yaw:.2,near:nearOrchardStall,ask:'어머, 어서 와요~ 대화할래요? 아님 뭐 살래요?',buy:'과일 보러 가기'},
 {id:'fish',name:'쭌사장',shop:'수산시장',x:fishMarketSite.x+1.75,z:fishMarketSite.z+2.6,yaw:-.12,near:nearFishMarket,ask:'왔어? 대화할래? 아님 뭐 살래?',buy:'생선 팔래'}
]
export const clerkRadius=.5
const nearFeet=nearPoints(clerks.map(c=>[c.x,c.z]))
export const clerkBlocked=(x:number,z:number)=>nearFeet(x,z,clerkRadius)
export const nearClerk=(x:number,z:number)=>clerks.find(c=>c.near(x,z)||Math.hypot(x-c.x,z-c.z)<2.3)
// Crops, fruit and seeds change hands at these two, as at the mile shop.
export const marketCounter=(x:number,z:number)=>{const id=nearClerk(x,z)?.id;return id==='produce'||id==='orchard'}
