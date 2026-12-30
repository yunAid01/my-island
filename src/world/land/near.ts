// "Is this spot beside a lane, or against a post?" is asked many thousand
// times while the island is laid out and while neighbours plan their walks.
// The answer is worked out here once, for everybody.
type Spot=readonly (number|undefined)[]
/** Metres from a spot to a straight leg. */
export function legGap(x:number,z:number,a:number,b:number,u:number,v:number){
 const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 return Math.hypot(x-a-t*dx,z-b-t*dz)
}
/** Tells whether a spot is less than `width` metres from any leg of the lines. */
export function nearLines(lines:readonly (readonly Spot[])[]){
 const legs=lines.flatMap(l=>l.slice(1).map((p,i)=>[l[i]![0]!,l[i]![1]!,p[0]!,p[1]!])),at=new Float64Array(legs.flat()),n=at.length
 const xs=legs.flatMap(l=>[l[0]!,l[2]!]),zs=legs.flatMap(l=>[l[1]!,l[3]!])
 const left=Math.min(...xs),right=Math.max(...xs),back=Math.min(...zs),front=Math.max(...zs)
 return (x:number,z:number,width:number)=>{
  if(x<left-width||x>right+width||z<back-width||z>front+width)return false
  for(let i=0;i<n;i+=4){
   const a=at[i]!,u=at[i+2]!
   if(a<u?x<a-width||x>u+width:x<u-width||x>a+width)continue
   const b=at[i+1]!,v=at[i+3]!
   if(b<v?z<b-width||z>v+width:z<v-width||z>b+width)continue
   if(legGap(x,z,a,b,u,v)<width)return true
  }
  return false
 }
}
/** Tells whether a spot is less than `r` metres from any of the points. */
export function nearPoints(points:readonly Spot[]){
 const at=new Float64Array(points.flatMap(p=>[p[0]!,p[1]!])),n=at.length
 return (x:number,z:number,r:number)=>{
  for(let i=0;i<n;i+=2){
   const p=x-at[i]!
   if(p>=r||p<=-r)continue
   const q=z-at[i+1]!
   if(p*p+q*q<r*r)return true
  }
  return false
 }
}
