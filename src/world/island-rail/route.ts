// Coastal circuit in world metres. The north tunnel and pier anchor the two
// arcs following the eastern and western beaches.
export type Spot=readonly [x:number,z:number]
const bends:readonly Spot[]=[
 [-95,-41],[-100,-31],[-105,-17],[-108,-3],[-109,9],[-107,22],[-103,34],[-98,45],[-90,56],[-79,65],[-67,72],[-55,71],
 [-44,60],[-34,61],[-28,67.5],[-21,74],[-13,80.5],[-3,85.5],[8,80.7],[19,75.6],[30,72.3],[40,70],[52,71],[65,70],
 [78,67],[90,60],[101,49],[111,37],[119,23],[123,10],[124,-3],[121,-16],[116,-29],[110,-40],[100,-50],
 [88,-54],[76,-55],[65,-56],[56,-58],[44,-66],[30,-71],[16,-74],[0,-76],[-16,-75],[-32,-70],[-48,-64],[-62,-60],[-75,-54.5],[-87,-49.75]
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
const rests=([[-81,64],[90,59],[-86,-49],[95,-51],[16.8,76.5]] as const).map(([x,z])=>{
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
   for(let j=-16;j<=16;j++){
    const k=wrap(i+j),[x,z]=next[k]!,s=(x-x0)*u+(z-z0)*v,w=Math.min(1,(17-Math.abs(j))/7)*.8
    next[k]=[x+(x0+s*u-x)*w,z+(z0+s*v-z)*w]
   }
  }
  line=next
 }
 return line
})()
export type StopId='sunset'|'breakfast'|'lantern'|'sparkle'|'gather'
export const railStops:readonly {id:StopId,name:string,at:Spot}[]=[
 {id:'sunset',name:'노을멍역',at:[-81,64]},{id:'breakfast',name:'아침먹고역',at:[90,59]},
 {id:'lantern',name:'깜깜끝역',at:[-86,-49]},{id:'sparkle',name:'반짝돌역',at:[95,-51]},{id:'gather',name:'다모여역',at:[16.8,76.5]}
]
export const railCrossings:readonly Spot[]=[[-98.144,43.143],[107.69,40.821],[-99.975,-31.489],[112.462,-35.233],[.526,81.851],[-25.184,70.209]]
