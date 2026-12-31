import type {Stand} from './shop-interiors.ts'
// The pickaxe shop and the cave it equips you for.
const stand=(id:string,label:string|undefined,x:number,z:number,w:number,d:number):Stand=>({id,x,z,w,d,...(label?{label}:{})})
export const mineShop={name:'곡괭이 상회',keeper:'우직이',x:5,z:3.9,stands:[
 stand('keeper','우직이에게 광물 팔기',0,-2.75,1.25,1.15),
 ...([[-3.9,-1.7],[-3.9,-.35],[-3.9,1],[3.9,-1.7]] as const).map(([x,z],i)=>stand('pick'+(i+1),'곡괭이 고르기',x,z,.5,.42)),
 stand('lamp','헬멧 등불 고르기',3.9,-.35,.5,.42),stand('ore',undefined,3.9,1.05,.55,.55)]} as const
// Ore grows along the cave walls and on two islands of rock in the middle.
const veins:readonly (readonly [number,number])[]=[
 [-7.9,-3.6],[-5.2,-5.3],[-2,-5.4],[1.3,-5.3],[4.9,-5.3],[7.9,-3.5],[8,-.2],[-8.1,-.2],[-4.4,-1.9],[5.3,-1.8],[-7.8,3.3],[7.8,3.2]
]
export const mineCave={name:'반짝이 광산',keeper:'',x:9.4,z:6.6,stands:veins.map(([x,z],i)=>stand('vein'+i,'곡괭이로 캐기',x,z,.62,.55)).concat(
 stand('cart',undefined,2.6,.2,.62,.95),stand('prop',undefined,-3.1,-1.1,.22,.22),stand('prop',undefined,3.1,-3.6,.22,.22))} as const
