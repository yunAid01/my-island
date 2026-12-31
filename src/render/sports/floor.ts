import * as T from 'three'
import {futsal,hoops,tennis,type Court} from '../../world/sports/courts.ts'

// Everything flat about a court in one mesh: the coat, and the lines a hair
// above it. Positions are court metres from its middle.
const cream=0xfff6de
export const coatTop=.045
function sheet(){
 const at:number[]=[],rgb:number[]=[],ink=new T.Color()
 const quad=(c:number,u0:number,v0:number,u1:number,v1:number,h:number,tone=1)=>{
  ink.setHex(c).multiplyScalar(tone)
  for(const [u,v] of [[u0,v0],[u0,v1],[u1,v1],[u0,v0],[u1,v1],[u1,v0]] as const){at.push(u,h,v);rgb.push(ink.r,ink.g,ink.b)}
 }
 const line=(u0:number,v0:number,u1:number,v1:number,w=.07)=>quad(cream,Math.min(u0,u1)-w/2,Math.min(v0,v1)-w/2,Math.max(u0,u1)+w/2,Math.max(v0,v1)+w/2,coatTop+.008)
 const frame=(u0:number,v0:number,u1:number,v1:number)=>{line(u0,v0,u1,v0);line(u0,v1,u1,v1);line(u0,v0,u0,v1);line(u1,v0,u1,v1)}
 const arc=(u:number,v:number,r:number,a:number,b:number,c=cream,inner=r-.07,h=coatTop+.008)=>{
  const n=Math.max(8,Math.round(Math.abs(b-a)*10));ink.setHex(c)
  for(let i=0;i<n;i++){
   const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n,P=[Math.cos(p),Math.sin(p)] as const,Q=[Math.cos(q),Math.sin(q)] as const
   for(const [d,s] of [[P,inner],[Q,r],[P,r],[P,inner],[Q,inner],[Q,r]] as const){at.push(u+d[0]*s,h,v+d[1]*s);rgb.push(ink.r,ink.g,ink.b)}
  }
 }
 return {quad,line,frame,arc,mesh(name:string,x:number,y:number,z:number,turn:number,material:T.Material){
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(at,3)).setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(at.flatMap((n,i)=>i%3===0?[n/1.7,at[i+2]!/1.7]:[]),2))
  // Every face looks straight up.
  g.setAttribute('normal',new T.Float32BufferAttribute(at.map((_,i)=>i%3===1?1:0),3))
  const m=new T.Mesh(g,material);m.name=name;m.position.set(x,y,z);m.rotation.y=turn;m.receiveShadow=true;m.userData.ownGeometry=true;return m
 }}
}
export function courtFloor(c:Court,y:number,material:T.Material){
 const s=sheet(),w=c.w-.1,d=c.d-.1
 if(c.id==='tennis'){
  const {long,wide,box,single}=tennis
  s.quad(0x5f9d6b,-w,-d,w,d,coatTop);s.quad(0x3f82ad,-long,-wide,long,wide,coatTop+.004)
  s.frame(-long,-wide,long,wide);s.line(-long,-single,long,-single);s.line(-long,single,long,single)
  for(const e of [-1,1]){s.line(e*box,-single,e*box,single);s.line(e*long,0,e*(long-.22),0)}
  s.line(-box,0,box,0)
 }else if(c.id==='hoops'){
  const {long,wide,rim,arc}=hoops
  s.quad(0x3f8c86,-w,-d,w,d,coatTop);s.quad(0xdf8f55,-long,-wide,long,wide,coatTop+.004)
  s.frame(-long,-wide,long,wide);s.line(0,-wide,0,wide);s.arc(0,0,1.15,0,Math.PI*2,0x3f8c86,0,coatTop+.006);s.arc(0,0,1.15,0,Math.PI*2)
  for(const e of [-1,1]){
   const key=long-3.9,turn=e>0?Math.PI/2:-Math.PI/2
   s.quad(0x3f8c86,Math.min(e*key,e*long),-1.25,Math.max(e*key,e*long),1.25,coatTop+.006)
   s.line(e*key,-1.25,e*long,-1.25);s.line(e*key,1.25,e*long,1.25);s.line(e*key,-1.25,e*key,1.25)
   s.arc(e*key,0,1.25,turn,turn+Math.PI);s.arc(e*rim,0,arc,turn,turn+Math.PI)
   s.line(e*rim,-arc+.035,e*long,-arc+.035);s.line(e*rim,arc-.035,e*long,arc-.035)
  }
 }else{
  const {long,wide}=futsal,n=12
  for(let i=0;i<n;i++)s.quad(i%2?0x66a84f:0x5b9c48,-w+2*w*i/n,-d,-w+2*w*(i+1)/n,d,coatTop)
  s.frame(-long,-wide,long,wide);s.line(0,-wide,0,wide);s.arc(0,0,1.5,0,Math.PI*2);s.arc(0,0,.12,0,Math.PI*2,cream,0)
  for(const e of [-1,1]){
   const turn=e>0?Math.PI/2:-Math.PI/2,r=2.5
   s.arc(e*long,futsal.goal-.4,r,e>0?Math.PI/2:0,e>0?Math.PI:Math.PI/2);s.arc(e*long,-futsal.goal+.4,r,e>0?Math.PI:-Math.PI/2,e>0?Math.PI*1.5:0)
   s.line(e*(long-r+.035),-1.1,e*(long-r+.035),1.1);s.arc(e*(long-3.4),0,.1,turn,turn+Math.PI*2,cream,0)
  }
 }
 return s.mesh('court-floor-'+c.id,c.x,y,c.z,c.turn,material)
}
