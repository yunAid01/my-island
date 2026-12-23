// Distances in metres. The inside edge of the padded rail is .32 from the perimeter.
export const bumperRadius=1.07
export const bumperBounds={x:8.5-.32-bumperRadius,z:6-.32-bumperRadius}
export const bumperSeconds=45
export const boostSeconds=2.5
type Car={x:number,z:number,vx:number,vz:number,yaw:number,steer:number,jolt:number,cooldown:number}
type Hit={x:number,z:number,scored:boolean,strength:number}
type Round={cars:Car[],hits:Hit[],score:number,remaining:number,recharge:number,held:boolean}
const clamp=(v:number,n:number)=>Math.max(-n,Math.min(n,v))

export function bumperRound():Round{
 const cars=[[-4.52,3.02],[4.52,-3.02],[-4.52,-3.02],[4.52,3.02]] as const
 return {cars:cars.map(([x,z])=>({x,z,vx:0,vz:0,yaw:Math.atan2(-x,-z),steer:0,jolt:0,cooldown:0})),
  hits:[],score:0,remaining:bumperSeconds,recharge:0,held:false}
}

function drive(c:Car,dt:number,dx:number,dz:number,speed:number){
 const length=Math.hypot(dx,dz),k=speed/Math.max(1,length)
 const target=length>.02?Math.atan2(dx,dz):c.yaw
 const turn=Math.atan2(Math.sin(target-c.yaw),Math.cos(target-c.yaw))
 c.steer=clamp(turn*1.6,1)
 c.yaw+=clamp(turn,dt*9)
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

function collide(round:Round,a:Car,b:Car,dx:number,dz:number){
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
 const scored=a===round.cars[0]&&approach>1.35&&dx*nx+dz*nz>.14&&b.cooldown===0
 if(scored){round.score++;b.cooldown=.73}
 round.hits.push({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,scored,strength:closing})
}

function simulation(round:Round,dt:number,dx:number,dz:number,time:number){
 const {cars}=round
 const player=cars[0]!
 drive(player,dt,dx,dz,round.recharge>boostSeconds-.36?11:6.9)
 for(let i=1;i<cars.length;i++){
  const c=cars[i]!
  // Alternate interception runs with wide arcs. Keep the bots from forming a queue.
  const cycle=Math.floor(time/2.85+i*.71),angle=time*(.95+.15*i)+i*2.094
  const target=cars[(cycle+i)%3===0?0:i%3+1]!
  const chase=cycle%3!==1
  const tx=chase?target.x+.18*target.vx+.52*Math.sin(angle):5.97*Math.cos(angle)
  const tz=chase?target.z+.18*target.vz+.52*Math.cos(angle):3.94*Math.sin(angle)
  drive(c,dt,tx-c.x,tz-c.z,4.05+.41*i)
 }
 for(let i=0;i<cars.length;i++){
  for(let j=i+1;j<cars.length;j++)collide(round,cars[i]!,cars[j]!,dx,dz)
 }
 for(const c of cars)wall(round,c)
 round.recharge=Math.max(0,round.recharge-dt)
}

export function bumperStatus(r:Round){
 return {remaining:r.remaining,score:r.score,done:r.remaining===0,boostReady:r.recharge<=1e-8}
}

export function advanceRound(r:Round,dt:number,dx:number,dz:number,boost:boolean){
 if(r.remaining===0||!Number.isFinite(dt)||dt<=0)return bumperStatus(r)
 r.hits.length=0
 const elapsed=Math.min(dt,r.remaining)
 const length=Math.hypot(dx,dz)
 if(!Number.isFinite(length)){dx=dz=0}
 else if(length>1){dx/=length;dz/=length}
 const pressed=boost&&Math.hypot(dx,dz)>.14
 if(pressed&&!r.held&&r.recharge<=1e-8){
  const a=r.cars[0]!,k=10.7/Math.hypot(dx,dz)
  a.vx=dx*k;a.vz=dz*k
  r.recharge=boostSeconds
 }
 r.held=pressed
 // Small physics steps keep fast, boosted cars from tunnelling on a slow frame.
 const steps=Math.ceil(elapsed*90),h=elapsed/steps
 for(let i=0;i<steps;i++)simulation(r,h,dx,dz,bumperSeconds-r.remaining+i*h)
 r.remaining-=elapsed
 if(r.remaining<1e-8)r.remaining=0
 return bumperStatus(r)
}
