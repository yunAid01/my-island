import {skyline} from '../duel-skyline.ts'
import {type Island,type Point,sin,cos,PI,tau,sides,themes,polar} from './stone.ts'
import {stonework,crest} from './crest.ts'

export function gallery(id:Island){
 const [stone,ink,tile,cloth,metal,accent,pale]=themes[id]
 const g=stonework()
 function lathe(a:number,r:number,c:number,y:number,h:number,base:number,top:number,n=6,lean=0){
  const [x,,z]=polar(a,r,0)
  const point=(i:number,t:number):Point=>{
   const u=a+tau*i/n,d=t?top:base
   return [x+d*sin(u)+t*lean*cos(a),y+t*h,z+d*cos(u)-t*lean*sin(a)]
  }
  for(let i=0;i<n;i++){
   const A=point(i,0),B=point(i+1,0),C=point(i+1,1),D=point(i,1)
   g.tri(c,A,B,C)
   if(top){
    g.tri(c,A,C,D)
    g.tri(c,C,[x+lean*cos(a),y+h,z-lean*sin(a)],D,1.12)
   }
  }
 }
 // Hand-set pennants with a raised hem, fluted fabric and a mirrored crest.
 function standard(a:number,r:number,high:number,large:boolean){
  const h=large?3.36:2.16,w=large?1.335:.78
  const face=(x:number,y:number,k=0):Point=>{
   const z=r-.18-.12*cos(3.8*x)-k*.024
   return [sin(a)*z-x*w*cos(a),high+.37*h*y-.405*h,cos(a)*z+x*w*sin(a)]
  }
  for(const s of sides){
   const b=a+s*1.04*w/r
   lathe(b,r,ink,1.7,high-1.26,.084,.068)
   lathe(b,r,metal,high+.44,.45,.17,0)
  }
  for(let i=-6;i<6;i++){
   const x=i/6,u=x+1/6
   const bottom=(t:number)=>-1.572+.65*Math.abs(t)
   const tint=i===-6||i===5?metal:cloth
   g.quad(tint,face(x,1.07),face(x,bottom(x)),face(u,bottom(u)),face(u,1.07),.94+.16*cos(i*1.9))
   for(const v of [0,1]){
    const edge=(t:number)=>v?1.07:bottom(t)
    g.quad(metal,face(x,edge(x),1),face(u,edge(u),1),face(u,edge(u)+.084,1),face(x,edge(x)+.084,1))
   }
  }
  crest(g,id,(x,y,k)=>face(.798*x,.765*y,k+5))
 }
 for(let i=0;i<64;i++){
  const a=(i-.5)*tau/64,b=(i+.5)*tau/64
  const front=cos(i*tau/64)>.47,high=front?.235:.56
  // Downward courses taper to an inset skirt so no sky leaks around the floor.
  g.wall(ink,a,b,20.919,-1.42,.01)
  g.wall(stone,a,b,21,-1.23,-.28,i%2?.81:.99)
  g.wall(metal,a,b,21.012,-.45,-.35)
  g.band(ink,a,b,20.08,21.02,.016)
  for(const [lo,hi,ri,ro,c] of [[.01,high,20.13,20.96,i%2?stone:tile],[high,high+.084,20.07,21.02,metal]] as const){
   const l=a+.001,u=b-.001
   g.wall(c,l,u,ri,lo,hi);g.wall(c,l,u,ro,lo,hi)
   g.band(c,l,u,ri,ro,hi)
   for(const t of [l,u])g.quad(c,polar(t,ri,lo),polar(t,ro,lo),polar(t,ro,hi),polar(t,ri,hi),.81)
  }
  if(i%2)continue
  const angle=tau*i/64,h=front?.51:1.51
  lathe(angle,20.57,ink,high,h-high,.22,.167)
  lathe(angle,20.57,metal,h,.11,.26,.235)
  lathe(angle,20.57,accent,h+.11,front?.21:.42,.214,0,5)
  if(!front&&cos(angle+tau/32)<=.47){
   for(const y of [.913,1.28]){
    g.wall(cloth,angle,angle+tau/32,20.57,y-.095,y+.052)
    g.band(metal,angle,angle+tau/32,20.51,20.63,y+.052)
   }
  }
 }
 // Three curved terraces, with a stair aisle between each pair of seating bays.
 for(let row=0;row<3;row++){
  const r=21.08+row*1.388,y=.76+row*.68
  for(let i=-29;i<29;i++){
   const a=PI+i*.042,b=a+.042
   const aisle=(i+29)%10===8||(i+29)%10===9
   g.wall(stone,a,b,r,-.96,y)
   g.wall(ink,a,b,r+1.388,-.96,y)
   g.band(aisle?tile:stone,a,b,r,r+1.388,y)
   g.band(aisle?stone:metal,a,b,r,r+.14,y+.015)
   if(aisle){
    g.wall(tile,a,b,r-.66,y-.34,y-.32)
    g.wall(stone,a,b,r-.66,y-.68,y-.34)
    g.band(tile,a,b,r-.66,r,y-.34)
    continue
   }
   g.wall(cloth,a,b,r+.36,y,y+.27)
   g.band(cloth,a,b,r+.36,r+1.11,y+.27)
   // Little cheering sprites in matching scarves, with faceted hats and pom-poms.
   if((i+row*3)%3===0)continue
   const t=a+.021,base=r+.716
   const cap=[metal,accent,cloth,pale][(i+row+32)%4]!
   const lift=.035*cos(13*i+row)
   lathe(t,base,cap,y+.27,.44,.285,.206,5)
   lathe(t,base,pale,y+.61,.4,.27,.239,7)
   lathe(t,base,cap,y+.919,.312+lift,.329,.054,7,.09)
   lathe(t,base,metal,y+1.229+lift,.105,.083,0,5)
   for(const s of sides){
    lathe(t+s*.0043,base-.239,ink,y+.755,.103,.046,.04,4)
    if((i+row)%2===0)lathe(t+s*.014,base,cap,y+.462,.365,.076,.104,4,s*.11)
   }
  }
 }
 for(let i=-3;i<=3;i++){
  if(i===0)continue
  const a=PI+i*.398,r=24.89
  const high=i===0?7.95:i%2?5.94:6.78
  standard(a,r,high,i%2===0)
 }
 // Each island's gate piers echo its material and silhouette.
 for(const s of sides){
  const a=PI+s*1.325,r=22.74
  for(const [y,h,b,t,c] of [[-1,1.92,1.456,1.24,ink],[.92,.25,1.41,1.32,metal],[1.17,2.3,1.25,.875,stone],[3.47,.24,.996,1.17,metal],[3.71,.38,1.148,.775,cloth]] as const)
   lathe(a,r,c,y,h,b,t,8)
  if(id==='amazon'||id==='squirrel'){
   lathe(a,r,ink,4.09,.99,.41,.25)
   for(let j=-2;j<=2;j++){
    const k=Math.abs(j)
    lathe(a+.031*j,r,accent,4.86-k*.29,1.47-k*.208,.614,0,5,j*.475)
   }
   if(id==='squirrel')lathe(a,r,metal,5.19,.37,.69,.39,7)
  }else if(id==='sky'||id==='desert'||id==='moon'){
   const n=id==='moon'?8:id==='desert'?4:6
   lathe(a,r,accent,4.09,1.098,.824,.725,n)
   lathe(a,r,metal,5.188,id==='desert'?.811:1.347,.819,0,n)
   lathe(a,r,pale,6.163,.722,.163,0,5)
  }else{
   for(let j=-1;j<=1;j++){
    const h=id==='deep'?1.54:2.13
    lathe(a+j*.018,r,accent,4.09,h-(j?.64:0),.36,0,id==='lava'?4:6,j*.559)
   }
  }
 }
 skyline(g,id,themes[id])
 return g.mesh('duel-stands')
}
