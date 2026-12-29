import type {Spot} from './wild-shore.ts'
// One easy line through a few points, a metre at a time.
export function curve(points:readonly Spot[]){
 const out:Spot[]=[]
 for(let i=0;i<points.length-1;i++){
  const [a,b,c,d]=[points[Math.max(0,i-1)]!,points[i]!,points[i+1]!,points[Math.min(points.length-1,i+2)]!],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]))
  for(let k=0;k<n;k++){
   const t=k/n,mix=(j:0|1)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)
   out.push([mix(0),mix(1)])
  }
 }
 out.push(points[points.length-1]!)
 return out
}
