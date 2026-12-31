import {hammerKinds} from '../monsters/hammer-kinds.ts'
// 뿅뿅 망치 가게: the island hammers stand down either
// side, the special ones in two shorter rows with the way to the counter between.
const spots=[-1,1].flatMap(s=>[-2.75,-1.05,.65,2.35].map(z=>[s*4.85,z] as const)).concat([-1,1].flatMap(s=>[-.85,.8,2.45].map(z=>[s*2.5,z] as const)))
export const hammerShop={name:'뿅뿅 망치 가게',keeper:'두덕이',x:6.2,z:4.3,stands:[
 {id:'keeper',label:'두덕이에게 말 걸기',x:0,z:-3.15,w:1.25,d:1.15},
 ...spots.map(([x,z],i)=>({id:'hammer'+(i+1),label:hammerKinds[i+1]!.name+' 보기',x,z,w:.52,d:.52,cost:hammerKinds[i+1]!.miles}))
]} as const
