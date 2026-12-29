// The cards of our own jewel workshop: five colours of chip and one wild chip,
// three rows of stalls, and visitors who come to whoever built enough.
export const jewelNames=['햇살','바다','숲','별빛','노을','무지개'] as const
export const wild=5,colours=5
export type Stall={id:number,level:0|1|2,color:number,cost:number[],points:number}
// One line per card: points, then the price counted from the card's own colour.
const rows=[
 [[0,0,1,2,0,1],[0,0,0,2,0,2],[0,1,0,1,2,0],[0,0,3,0,0,0],[0,0,1,1,2,1],[0,0,2,0,1,2],[0,1,1,0,0,3],[1,0,0,0,4,0]],
 [[1,0,2,0,3,2],[1,2,0,3,0,1],[2,0,1,4,0,3],[2,1,5,0,1,0],[2,4,0,1,2,0],[3,0,0,2,0,6]],
 [[3,0,4,2,4,3],[4,0,3,6,0,2],[4,2,0,0,7,0],[5,3,1,0,7,0]]
] as const
export const stalls:readonly Stall[]=rows.flatMap((lines,level)=>lines.flatMap(([points,...price])=>Array.from({length:colours},(_,color)=>({level:level as 0|1|2,color,points,cost:Array.from({length:colours},(_,i)=>price[(i-color+colours)%colours]!)})))).map((c,id)=>({id,...c}))
export const levelOf=(id:number)=>stalls[id]!.level
export const levels=[0,1,2] as const
// Visitors look at finished stalls, not at chips.
export type Visitor={id:number,wants:number[]}
export const visitorPoints=3
export const visitors:readonly Visitor[]=Array.from({length:10},(_,id)=>{
 const color=id%colours,wants=Array<number>(colours).fill(0)
 for(const k of id<colours?[0,2]:[0,1,3])wants[(color+k)%colours]=id<colours?4:3
 return {id,wants}
})
