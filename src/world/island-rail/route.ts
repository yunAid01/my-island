// The approved loop round the middle island, in world metres. The line stays on
// grass the whole way; the drawing and its checks live in the layout notes.
export type Spot=readonly [x:number,z:number]
const bends:readonly Spot[]=[
 [-51.2,-46],[-49.8,-36],[-48.8,-24],[-51.6,-12],[-56,0],[-60.8,11],[-63.8,21],[-64.8,31],[-63.4,40],[-59.5,48],[-52,53.4],[-43,56.6],
 [-35,61.5],[-28,67.5],[-21,74],[-13,80.5],[-3,83],[8,82.6],[19,78.8],[30,73.4],[38.5,66.8],[43.8,59],[47,50.5],[52,43],
 [60,37],[69,31.6],[77.5,26],[84,18.5],[87,9],[86,-1],[80.5,-10],[73,-18],[65.5,-26],[58,-34.5],[50,-42.5],[42.6,-50],
 [37.8,-58.5],[32,-66.5],[20,-71.5],[0,-73.5],[-20,-72],[-34,-67],[-44,-60],[-49.4,-53]
]
// A closed smooth curve through the bends, sampled about every metre.
export const railLoop:readonly Spot[]=(()=>{
 const out:Spot[]=[],n=bends.length,at=(i:number)=>bends[(i+n)%n]!
 for(let i=0;i<n;i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]))
  for(let k=0;k<steps;k++){
   const t=k/steps,mix=(j:0|1)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)
   out.push([mix(0),mix(1)])
  }
 }
 return out
})()
export type StopId='sunset'|'breakfast'|'lantern'|'sparkle'|'gather'
export const railStops:readonly {id:StopId,name:string,at:Spot}[]=[
 {id:'sunset',name:'노을멍역',at:[-59.5,48]},{id:'breakfast',name:'아침먹고역',at:[50.2,45.4]},
 {id:'lantern',name:'깜깜끝역',at:[-49.8,-52]},{id:'sparkle',name:'반짝돌역',at:[45,-47.6]},{id:'gather',name:'다모여역',at:[12,81.5]}
]
export const railCrossings:readonly Spot[]=[[-63.4,40],[55.8,39.9],[-50.9,-44],[51.3,-41.2],[-56,0],[-.3,83.2],[-25.2,70.1]]
