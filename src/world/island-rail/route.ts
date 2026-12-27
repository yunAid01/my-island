// The approved loop round the middle island, in world metres. The line stays on
// grass the whole way; the drawing and its checks live in the layout notes.
export type Spot=readonly [x:number,z:number]
const bends:readonly Spot[]=[
 [-84,-41],[-85,-31],[-84,-20],[-88,-8],[-94,5],[-98,17],[-98,29],[-94,40],[-87,50],[-78,57],[-66,60],[-55,60],
 [-43,61],[-34,64],[-28,67.5],[-21,74],[-13,80.5],[-3,83],[8,82.6],[19,78.8],[30,75.4],[40,73],[52,70],[65,63],
 [78,55],[89,47],[100,36],[109,24],[114,10],[112,-3],[105,-15],[96,-24],[86,-34],[76,-44],[66,-51],
 [56,-58],[44,-66],[30,-71],[16,-74],[0,-76],[-16,-75],[-32,-70],[-48,-64],[-62,-60],[-73,-56],[-80,-49]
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
const rests=([[-79,56],[76,56],[-79,-48],[71,-48],[15.2,80.4]] as const).map(([x,z])=>{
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
 {id:'sunset',name:'노을멍역',at:[-79,56]},{id:'breakfast',name:'아침먹고역',at:[76,56]},
 {id:'lantern',name:'깜깜끝역',at:[-79,-48]},{id:'sparkle',name:'반짝돌역',at:[71,-48]},{id:'gather',name:'다모여역',at:[15.2,80.4]}
]
export const railCrossings:readonly Spot[]=[[-93.14,38.545],[92.888,42.617],[-84.617,-31.363],[84.039,-36.075],[0.001,81.85],[-25.62,70.53]]
