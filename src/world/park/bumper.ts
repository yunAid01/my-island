// Distances in metres. The inside edge of the padded rail is .32 from the perimeter.
export const bumperRadius=1.07
export const bumperBounds={x:8.5-.32-bumperRadius,z:6-.32-bumperRadius}
export const bumperSeconds=45
export const boostSeconds=2.5
type Car={x:number,z:number,vx:number,vz:number,yaw:number,steer:number,jolt:number,cooldown:number,score:number,recharge:number,pulse:number}
type Hit={x:number,z:number,scored:boolean,strength:number}
type Round={cars:Car[],hits:Hit[],remaining:number,held:boolean,frame:number}
const clamp=(v:number,n:number)=>Math.max(-n,Math.min(n,v))

export function bumperRound():Round{
 const cars=[[-4.52,3.02],[4.52,-3.02],[-4.52,-3.02],[4.52,3.02]] as const
 return {cars:cars.map(([x,z])=>({x,z,vx:0,vz:0,yaw:Math.atan2(-x,-z),steer:0,jolt:0,cooldown:0,score:0,recharge:0,pulse:0})),
  hits:[],remaining:bumperSeconds,held:false,frame:Infinity}
}

function drive(c:Car,dt:number,dx:number,dz:number,speed:number,follow=false){
 const reverse=follow&&dz>0
 if(follow){
  // Cockpit controls use the car's heading, including when backing up.
  const aim=c.yaw-dx*.55,throttle=(reverse?-1:1)*Math.max(Math.abs(dz),.62*Math.abs(dx))
  dx=Math.sin(aim)*throttle;dz=Math.cos(aim)*throttle
 }
 const length=Math.hypot(dx,dz),k=speed/Math.max(1,length)
 const target=length>.02?Math.atan2(dx,dz)+(reverse?Math.PI:0):c.yaw
 const turn=Math.atan2(Math.sin(target-c.yaw),Math.cos(target-c.yaw))
 c.steer=clamp(turn*1.6,1)
 c.yaw+=clamp(turn,dt*(follow?2.72:9))
 c.recharge=Math.max(0,c.recharge-dt)
 // Give the car time to recoil before traction returns.
 const grip=1-Math.exp(-dt*(c.jolt>.08?1.35:5.7))
 c.vx+=(dx*k-c.vx)*grip
 c.vz+=(dz*k-c.vz)*grip
 c.x+=c.vx*dt;c.z+=c.vz*dt
 c.cooldown=Math.max(0,c.cooldown-dt)
 c.jolt=Math.max(0,c.jolt-dt)
}

function wall(round:Round,c:Car){
 for(const axis of ['x','z'] as const){
  const bound=bumperBounds[axis],side=Math.sign(c[axis]),velocity=axis==='x'?'vx':'vz'
  if(Math.abs(c[axis])<=bound)continue
  c[axis]=side*bound
  const speed=c[velocity]*side
  if(speed<=0)continue
  c[velocity]*=-.72
  if(speed>2){
   c.jolt=.19
   const edge=side*bumperRadius
   round.hits.push({x:c.x+(axis==='x'?edge:0),z:c.z+(axis==='z'?edge:0),scored:false,strength:speed})
  }
 }
}

function collide(round:Round,i:number,j:number,controls:Input[]){
 const a=round.cars[i]!,b=round.cars[j]!
 const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z)
 const overlap=2*bumperRadius-d
 if(overlap<=0)return
 const nx=d>1e-6?x/d:1,nz=d>1e-6?z/d:0
 a.x-=nx*overlap*.5;a.z-=nz*overlap*.5
 b.x+=nx*overlap*.5;b.z+=nz*overlap*.5
 const approach=a.vx*nx+a.vz*nz
 const closing=approach-b.vx*nx-b.vz*nz
 if(closing<=0)return
 // Equal masses, restitution .84. Do not damp tangential velocity.
 const impulse=closing*.92
 a.vx-=nx*impulse;a.vz-=nz*impulse
 b.vx+=nx*impulse;b.vz+=nz*impulse
 if(closing<1.6)return
 a.jolt=b.jolt=.24
 const attacking=(input:Input|undefined,c:Car,dir:number)=>{
  if(!input)return false
  const {x,z,follow}=input
  if(!follow)return (x*nx+z*nz)*dir>.14
  const heading=c.yaw-x*.55,speed=(z>0?-1:1)*Math.max(Math.abs(z),.62*Math.abs(x))
  return speed*(Math.sin(heading)*nx+Math.cos(heading)*nz)*dir>.14
 }
 const reverse=closing-approach
 const first=approach>1.35&&attacking(controls[i],a,1)&&b.cooldown===0
 const second=reverse>1.35&&attacking(controls[j],b,-1)&&a.cooldown===0
 if(first){a.score++;b.cooldown=.73}
 if(second){b.score++;a.cooldown=.73}
 round.hits.push({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,scored:first||second,strength:closing})
}

function simulation(round:Round,dt:number,controls:Input[],time:number){
 const {cars}=round
 for(let i=0;i<cars.length;i++){
  const c=cars[i]!,input=controls[i]
  if(input){
   drive(c,dt,input.x,input.z,c.recharge>boostSeconds-.36?11:6.9,input.follow)
   continue
  }
  // Alternate interception runs with wide arcs. Keep the bots from forming a queue.
  const cycle=Math.floor(time/2.85+i*.71),angle=time*(.95+.15*i)+i*2.094
  const target=cars[(cycle+i)%3===0?0:i%3+1]!
  const chase=cycle%3!==1
  const tx=chase?target.x+.18*target.vx+.52*Math.sin(angle):5.97*Math.cos(angle)
  const tz=chase?target.z+.18*target.vz+.52*Math.cos(angle):3.94*Math.sin(angle)
  drive(c,dt,tx-c.x,tz-c.z,4.05+.41*i)
 }
 for(let i=0;i<cars.length;i++){
  for(let j=i+1;j<cars.length;j++)collide(round,i,j,controls)
 }
 for(const c of cars)wall(round,c)
}

export function bumperStatus(r:Round,slot=0){
 const c=r.cars[slot]!
 return {remaining:r.remaining,score:c.score,done:r.remaining===0,boostReady:c.recharge<=1e-8}
}

type Input={x:number,z:number,follow:boolean,boost:number}
type State=[number,number,number,number,number,number,number,number,number]
type Frame={ms:number,cars:State[]}
export type BumperPacket=Input|Frame

const bounded=(n:number,k:number)=>Number.isFinite(n)&&Math.abs(n)<=k
const dense=(v:unknown,n:number)=>Array.isArray(v)&&v.length===n&&Object.keys(v).length===n&&Object.keys(v).every((k,i)=>k===String(i))
function validState(a:State){
 if(!dense(a,9))return false
 const [x,z,vx,vz,yaw,steer,jolt,score,charge]=a
 return bounded(x,mm(bumperBounds.x))&&bounded(z,mm(bumperBounds.z))&&bounded(vx,40)&&bounded(vz,40)&&
  bounded(yaw,Math.PI+.001)&&bounded(steer,1)&&bounded(jolt,.24)&&jolt>=0&&
  Number.isInteger(score)&&score>=0&&score<=256&&bounded(charge,boostSeconds)&&charge>=0
}
export function validBumper(value:unknown,host?:boolean):value is BumperPacket{
 if(!value||typeof value!=='object'||Object.getPrototypeOf(value)!==Object.prototype)return false
 const packet=value as BumperPacket,n=Object.keys(packet).length
 if('ms'in packet)return host!==false&&n===2&&Number.isInteger(packet.ms)&&packet.ms>=0&&
  packet.ms<=bumperSeconds*1000&&dense(packet.cars,4)&&packet.cars.every(validState)
 return host!==true&&n===4&&bounded(packet.x,1)&&bounded(packet.z,1)&&typeof packet.follow==='boolean'&&
  Number.isSafeInteger(packet.boost)&&packet.boost>=0&&packet.boost<=1e5
}
const mm=(n:number)=>Math.round(n*1000)/1000
export function bumperFrame(r:Round):Frame{
 return {ms:Math.ceil(r.remaining*1000),cars:r.cars.map(c=>[
  mm(c.x),mm(c.z),mm(c.vx),mm(c.vz),mm(Math.atan2(Math.sin(c.yaw),Math.cos(c.yaw))),
  mm(c.steer),mm(c.jolt),c.score,mm(c.recharge)
 ])}
}

// Guest screens interpolate the host's four cars. They never run a second
// collision simulation, or manufacture points from a local prediction.
export function followFrame(r:Round,packet:BumperPacket|undefined,dt:number){
 if(!Number.isFinite(dt)||dt<=0||!r.remaining)return
 r.hits.length=0
 // Await the last authoritative score instead of leaving on an estimated
 // zero. The ride lobby closes invalid or disconnected sessions separately.
 r.remaining=Math.max(.001,r.remaining-dt)
 if(!validBumper(packet,true)||!('ms'in packet)||packet.ms>r.frame)return
 const fresh=packet.ms<r.frame
 const weight=r.frame===Infinity||packet.ms===0?1:1-Math.exp(-dt*22)
 r.frame=packet.ms
 r.remaining=Math.min(r.remaining,packet.ms/1000)
 const lead=Math.max(0,Math.min(.13,packet.ms/1000-r.remaining))
 packet.cars.forEach(([x,z,vx,vz,yaw,steer,jolt,score,charge],i)=>{
  const c=r.cars[i]!
  c.x+=(clamp(x+vx*lead,bumperBounds.x)-c.x)*weight
  c.z+=(clamp(z+vz*lead,bumperBounds.z)-c.z)*weight
  c.yaw+=weight*Math.atan2(Math.sin(yaw-c.yaw),Math.cos(yaw-c.yaw))
  c.steer=steer;c.vx=vx;c.vz=vz
  if(fresh&&(jolt>c.jolt+.05||score>c.score)){
   r.hits.push({x,z,scored:score>c.score,strength:4})
  }
  c.jolt=Math.max(0,jolt-lead)
  c.recharge=Math.max(0,charge-lead)
  c.score=score
 })
}

function ignite(c:Car,input:Input){
 let {x,z}=input
 if(input.follow){
  const angle=c.yaw-.55*x,throttle=(z>0?-1:1)*Math.max(Math.abs(z),.62*Math.abs(x))
  x=Math.sin(angle)*throttle;z=Math.cos(angle)*throttle
 }
 const len=Math.hypot(x,z)
 if(c.recharge>1e-8||len<=.14)return
 c.vx=x*(10.7/len);c.vz=z*(10.7/len)
 c.recharge=boostSeconds
}

export function advanceRound(r:Round,dt:number,dx:number,dz:number,boost:boolean,others:(BumperPacket|undefined)[]=[],follow=false){
 if(r.remaining===0||!Number.isFinite(dt)||dt<=0)return bumperStatus(r)
 r.hits.length=0
 const elapsed=Math.min(dt,r.remaining),length=Math.hypot(dx,dz)
 if(!Number.isFinite(length)){dx=dz=0}
 else if(length>1){dx/=length;dz/=length}
 const controls:Input[]=[{x:dx,z:dz,boost:0,follow}]
 const pressed=boost&&Math.hypot(dx,dz)>.14
 if(pressed&&!r.held)ignite(r.cars[0]!,controls[0]!)
 r.held=pressed
 // A boost counter survives a short tap between presence sends. Repeating
 // the same message while a button is held cannot fire it a second time.
 for(let i=1;i<Math.min(others.length,4);i++){
  const peer=others[i],c=r.cars[i]!
  if(!validBumper(peer,false)||!('boost'in peer)){
   controls.push({x:0,z:0,follow:false,boost:0})
   continue
  }
  controls.push(peer)
  if(peer.boost>c.pulse){
   c.pulse=peer.boost
   ignite(c,peer)
  }
 }
 // Small physics steps keep fast, boosted cars from tunnelling on a slow frame.
 const steps=Math.ceil(elapsed*90),h=elapsed/steps
 for(let i=0;i<steps;i++)simulation(r,h,controls,bumperSeconds-r.remaining+i*h)
 r.remaining-=elapsed
 if(r.remaining<1e-8)r.remaining=0
 return bumperStatus(r)
}
