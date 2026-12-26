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
const curve:readonly Spot[]=(()=>{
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
// A platform needs a straight edge. The curve is eased onto its own tangent
// in front of every stop, and is back on the old line two coaches further on.
const rests=([[-54.6,52.3],[48.9,47.4],[-48.06,-50.54],[44.6,-47.9],[15.2,80.4]] as const).map(([x,z])=>{
 let i=0
 curve.forEach(([a,b],k)=>{if(Math.hypot(a-x,b-z)<Math.hypot(curve[i]![0]-x,curve[i]![1]-z))i=k})
 return i
})
// Straighten a little, even out the bends that leaves behind, and again.
export const railLoop:readonly Spot[]=(()=>{
 const n=curve.length,wrap=(k:number)=>(k%n+n)%n
 let line=curve
 for(let pass=0;pass<40;pass++){
  const last=line,next:Spot[]=pass?last.map((_,k)=>{
   let x=0,z=0
   for(let j=-3;j<=3;j++){const q=last[wrap(k+j)]!;x+=q[0]/7;z+=q[1]/7}
   return [x,z]
  }):[...last]
  for(const i of rests){
   const [a,b]=next[wrap(i-8)]!,[c,d]=next[wrap(i+8)]!,l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l,[mx,mz]=next[i]!,x0=(a+c+mx)/3,z0=(b+d+mz)/3
   for(let j=-13;j<=13;j++){
    const k=wrap(i+j),[x,z]=next[k]!,s=(x-x0)*u+(z-z0)*v,w=Math.min(1,(14-Math.abs(j))/6)*.8
    next[k]=[x+(x0+s*u-x)*w,z+(z0+s*v-z)*w]
   }
  }
  line=next
 }
 return line
})()
export type StopId='sunset'|'breakfast'|'lantern'|'sparkle'|'gather'
export const railStops:readonly {id:StopId,name:string,at:Spot}[]=[
 {id:'sunset',name:'노을멍역',at:[-54.6,52.3]},{id:'breakfast',name:'아침먹고역',at:[48.9,47.4]},
 {id:'lantern',name:'깜깜끝역',at:[-48.06,-50.54]},{id:'sparkle',name:'반짝돌역',at:[44.6,-47.9]},{id:'gather',name:'다모여역',at:[15.2,80.4]}
]
export const railCrossings:readonly Spot[]=[[-61.57,39.42],[57.51,38.91],[-50.74,-38.94],[52.96,-39.26],[-56.23,-.08],[-.14,81.6],[-25.17,70.06]]
