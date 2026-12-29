import {smooth} from '../smooth.ts'

export type Spot=readonly [x:number,z:number]
// Every walker and the server must draw the same coast, so chance is dealt from
// a fixed seed: this is one throw of the dice, kept for good.
export function dice(seed:number){
 let a=seed*0x9e3779b9>>>0
 return ()=>{a=a+0x6d2b79f5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/2147483648-1}
}
// Uneven swells along a closed line: knots at random spacing and random height.
function swell(roll:()=>number,length:number,size:number,height:number){
 const knots:[at:number,h:number][]=[]
 for(let at=0;at<length-size*.5;at+=size*(1+.55*roll()))knots.push([at,height*roll()])
 return (s:number)=>{
  let i=knots.findIndex(k=>k[0]>s);if(i<0)i=knots.length
  const [a,h]=knots[i-1]!,[b,k]=knots[i]??[length,knots[0]![1]]
  return h+(k-h)*smooth(a,b,s)
 }
}
const rounded=(line:readonly Spot[]):Spot[]=>line.flatMap(([a,b],i)=>{
 const [u,v]=line[(i+1)%line.length]!
 return [[a*.75+u*.25,b*.75+v*.25],[a*.25+u*.75,b*.25+v*.75]] as const
})
// The corners give the lie of the land; coves, points and a ragged wash are
// thrown on top, `wild` metres deep. The beach is wide here and narrow there.
// Answers metres inside, negative at sea.
export function wildShore(corners:readonly Spot[],seed:number,wild=1){
 const base=rounded(rounded(corners)),roll=dice(seed),steps:Spot[]=[]
 base.forEach(([a,b],i)=>{
  const [u,v]=base[(i+1)%base.length]!,n=Math.max(1,Math.round(Math.hypot(u-a,v-b)/3))
  for(let k=0;k<n;k++)steps.push([a+(u-a)*k/n,b+(v-b)*k/n])
 })
 const length=steps.length*3,waves=([[44,3.3],[21,2.1],[10,1.1]] as const).map(([size,height])=>swell(roll,length,size,height*wild))
 const line=rounded(steps.map(([a,b],i)=>{
  const [p,q]=steps[(i+steps.length-1)%steps.length]!,[u,v]=steps[(i+1)%steps.length]!,l=Math.hypot(u-p,v-q)||1
  const out=waves.reduce((sum,w)=>sum+w(i*3),0)
  return [a+(v-q)/l*out,b-(u-p)/l*out]
 }))
 const lattice=Float32Array.from({length:1024},()=>1.12+.42*roll())
 const beach=(x:number,z:number)=>{
  const u=x/17+512,v=z/17+512,i=Math.floor(u),j=Math.floor(v),s=smooth(0,1,u-i),t=smooth(0,1,v-j)
  const at=(a:number,b:number)=>lattice[(a*37+b*101)&1023]!
  return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
 }
 const xs=line.map(p=>p[0]),zs=line.map(p=>p[1]),far=26
 const [left,right,back,front]=[Math.min(...xs)-far,Math.max(...xs)+far,Math.min(...zs)-far,Math.max(...zs)+far]
 const at=new Float64Array(line.flat()),n=at.length
 function measure(x:number,z:number){
  let near=Infinity,inside=false,a=at[n-2]!,b=at[n-1]!
  for(let i=0;i<n;i+=2){
   const u=at[i]!,v=at[i+1]!,dx=u-a,dz=v-b,s=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),t=s>0?s<1?s:1:0
   const p=x-a-t*dx,q=z-b-t*dz,d=p*p+q*q
   if(d<near)near=d
   if(b>z!==v>z&&x<a+(z-b)*dx/dz)inside=!inside
   a=u;b=v
  }
  return (inside?1:-1)*Math.sqrt(near)
 }
 // Far from the wash a walker or a tree only asks which side it is on, so the
 // nearest of a coarse set of remembered posts answers there.
 const cell=4,wide=Math.ceil((right-left)/cell)+1,posts=new Float32Array(wide*(Math.ceil((front-back)/cell)+1)).fill(NaN)
 const gap=(x:number,z:number)=>{
  if(x<left||x>right||z<back||z>front)return -99
  const i=Math.round((x-left)/cell),j=Math.round((z-back)/cell),k=j*wide+i
  let post=posts[k]!
  if(Number.isNaN(post))post=posts[k]=measure(left+i*cell,back+j*cell)
  if(post<-28||post>21)return post
  const d=measure(x,z)
  return d>0?d*beach(x,z):d
 }
 return {gap,line}
}
