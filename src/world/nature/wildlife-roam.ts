export type RoamPoint={x:number,y:number,z:number}
export type RoamPose=RoamPoint&{yaw:number,hop?:number}
type Floor=(x:number,z:number)=>number|null
const tau=Math.PI*2
const smooth=(u:number)=>u*u*(3-2*u)
const clamp=(u:number)=>Math.max(0,Math.min(1,u))
const angleDelta=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))

// A short checked local excursion; no runtime search or random state shared
// between clients. Dense floor samples keep the rabbit's feet on the slope.
function leg(a:RoamPoint,angle:number,d:number,floor:Floor){
 const count=Math.ceil(d/.18),path=[a]
 for(let k=1;k<=count;k++){
  const x=a.x+d*k/count*Math.sin(angle),z=a.z+d*k/count*Math.cos(angle)
  const y=floor(x,z)
  if(y===null||Math.abs(y-path[k-1]!.y)>.17)return
  path.push({x,y,z})
 }
 return path
}
function pointAlong(path:readonly RoamPoint[],u:number,reversed:boolean):RoamPoint{
 const f=(path.length-1)*(reversed?1-u:u),i=Math.min(path.length-2,Math.floor(f)),r=f-i
 const a=path[i]!,b=path[i+1]!
 return {x:a.x+(b.x-a.x)*r,y:a.y+(b.y-a.y)*r,z:a.z+(b.z-a.z)*r}
}

// Seeded anchors remain canonical. A decorative animal with an unsafe old
// anchor can use a nearby valid spot; neither plants nor save IDs move.
export function roamAnchor(a:RoamPoint,floor:Floor):RoamPoint|null{
 const y=floor(a.x,a.z)
 if(y!==null)return {...a,y}
 for(const r of [.75,1.5,2.5,3.5])for(let k=0;k<8;k++){
  const angle=k*tau/8,x=a.x+r*Math.sin(angle),z=a.z+r*Math.cos(angle),y=floor(x,z)
  if(y!==null)return {x,y,z}
 }
 return null
}

export function wildlifeRoam(a:RoamPoint,yaw:number,rank:number,hopping:boolean,floor:Floor):(time:number)=>RoamPose{
 type Excursion={path:RoamPoint[],yaw:number,duration:number,steps:number}
 const paths:Excursion[]=[]
 for(let k=0;k<8&&paths.length<2;k++){
  const angle=yaw+k*2.399963+rank*.37
  if(paths.some(p=>Math.abs(angleDelta(p.yaw,angle))<1.2))continue
  for(const d of [3.15+(rank%3)*.48,2.1,1.35]){
   const path=leg(a,angle,d,floor)
   if(!path)continue
   const steps=Math.ceil(d/.64),duration=hopping?steps*.57:d/1.55
   paths.push({path,yaw:angle,duration,steps})
   break
  }
 }
 if(!paths.length)return ()=>({...a,yaw})
 const initial=5+rank%5*.82,turn=.85,linger=2.3+rank%4*.23
 const period=initial+turn+paths.reduce((sum,p)=>sum+2*p.duration+2*turn+linger,0)
 return (time:number):RoamPose=>{
  let t=((time%period)+period)%period,heading=yaw
  if(t<initial)return {...a,yaw}
  t-=initial
  for(const p of paths){
   if(t<turn)return {...a,yaw:heading+angleDelta(heading,p.yaw)*smooth(t/turn)}
   t-=turn
   if(t<p.duration)return moving(p,t,false,hopping)
   t-=p.duration
   const end=p.path.at(-1)!
   if(t<linger)return {...end,yaw:p.yaw}
   t-=linger
   if(t<turn)return {...end,yaw:p.yaw+Math.PI*smooth(t/turn)}
   t-=turn
   if(t<p.duration)return moving(p,t,true,hopping)
   t-=p.duration
   heading=p.yaw+Math.PI
  }
  return {...a,yaw:heading+angleDelta(heading,yaw)*smooth(clamp(t/turn))}
 }
 function moving(p:Excursion,t:number,back:boolean,hop:boolean):RoamPose{
  const f=t/p.duration,step=f*p.steps,phase=step%1
  // Horizontal progress only while airborne; the planted toes do not slide.
  const u=hop?(Math.floor(step)+smooth(clamp((phase-.16)/.68)))/p.steps:f
  return {...pointAlong(p.path,u,back),yaw:p.yaw+(back?Math.PI:0),hop:hop?phase:undefined}
 }
}
