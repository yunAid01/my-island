// How 미래도시 vehicles move: Newton's laws in metres, kilograms and seconds.
// The driver (whoever holds the stick) only turns the wheel, opens the throttle
// or brakes. Everything else follows from force over mass: an engine of so many
// watts, four contact patches that hold μ times the weight on them and no more,
// weight shifting to the front under braking, air drag, gravity on a slope and
// in flight, and an impulse when something is hit.
import {cityCarClear,rampHeight,rideSpec,roomTo,type RideId,type Circle} from './city-rides.ts'
import {vehicleSize} from './city-traffic.ts'

const {PI,sin,cos,tan,abs,hypot,min,max,atan,atan2,sign,sqrt}=Math
const clamp=(v:number,a:number,b:number)=>max(a,min(b,v))
const wrap=(a:number)=>atan2(sin(a),cos(a))
export const gravity=9.8
const airDensity=1.2,rolling=.015
// Mass kg, engine W, grip μ, frontal drag area CdA m², wheel lock rad, height of
// the centre of mass m. The driver's own limit in town is `speed` in the ride list.
type Body={mass:number,power:number,grip:number,drag:number,lock:number,tall:number}
export const physics:Record<RideId,Body>={
 mint:{mass:980,power:62e3,grip:.9,drag:.62,lock:.66,tall:.5},
 sports:{mass:1350,power:260e3,grip:1.12,drag:.58,lock:.6,tall:.42},
 suv:{mass:1950,power:135e3,grip:.86,drag:.95,lock:.62,tall:.68},
 moto:{mass:210,power:17e3,grip:.95,drag:.5,lock:.62,tall:.6},
 police:{mass:1650,power:190e3,grip:1,drag:.66,lock:.62,tall:.5},
 fire:{mass:9500,power:120e3,grip:.78,drag:4.4,lock:.62,tall:1.15},
 ambulance:{mass:2900,power:140e3,grip:.84,drag:2.1,lock:.64,tall:.85},
 tank:{mass:1500,power:45e3,grip:.95,drag:1.8,lock:.85,tall:.5}
}
export type RidePose={id:RideId,x:number,z:number,yaw:number,vx:number,vz:number,w:number,
 y:number,rise:number,air:boolean,gear:1|-1,run:number,stuck:number,steer:number,
 speed:number,s:number,accel:number,curve:number,knock:number}
export const still={vx:0,vz:0,w:0,y:0,rise:0,air:false,gear:1,run:0,stuck:0,steer:0,speed:0,accel:0,curve:0,knock:0} as const
export const parked=({id,x,z,yaw}:{id:RideId,x:number,z:number,yaw:number}):RidePose=>({id,x,z,yaw,s:0,...still})

const step=1/120
export function driveRide(car:RidePose,dx:number,dz:number,t:number,others:readonly Circle[]=[]){
 const spec=rideSpec(car.id),[l,wide]=vehicleSize[spec.kind],push=Number.isFinite(dx+dz)?min(1,hypot(dx,dz)):0
 // Whoever already touches the car cannot pin it in place.
 const near=others.filter(c=>hypot(c.x-car.x,c.z-car.z)<l+16&&roomTo(car.x,car.z,car.yaw,l,wide,c)>=0)
 const free=(x:number,z:number,yaw:number)=>rampHeight(x,z)-car.y<.4&&cityCarClear(x,z,yaw,spec.kind,near)
 const look=driver(car,push?atan2(dx,dz):0,push,(x,z,yaw)=>cityCarClear(x,z,yaw,spec.kind,near))
 const from=car.speed,turns=Math.max(1,Math.round(t/step)),dt=t/turns
 car.knock=0
 for(let i=0;i<turns;i++)advance(car,push,look.aim,dt,min(spec.speed,look.top),l,wide,free)
 car.accel=(car.speed-from)/max(t,.001);car.curve=abs(car.speed)>.5?car.w/car.speed:0
 return {x:car.x,z:car.z}
}
// The driver's eyes: a gentle swerve round a lamp post, and off the throttle in
// time for whoever is ahead. It only chooses; the car still has to manage it.
const swerves=[0,.2,-.2,.45,-.45,.75,-.75]
function driver(car:RidePose,aim:number,push:number,clear:(x:number,z:number,yaw:number)=>boolean){
 const v=car.speed,hold=physics[car.id].grip*gravity*.72
 if(push<=.05||car.air)return {aim,top:99}
 const back=v<-.3||car.gear<0,far=v*v/(2*hold)+1.6+abs(v)*.12
 const room=(dir:number,want:number)=>{
  let high=rampHeight(car.x,car.z),d=0
  while(d<want){const n=min(want,d+.7),x=car.x+sin(dir)*n,z=car.z+cos(dir)*n,h=rampHeight(x,z);if(h-high>.4||!clear(x,z,back?car.yaw:dir))return d;high=h;d=n}
  return want
 }
 if(back){const d=room(car.yaw+PI,far);return {aim,top:d<far?max(.5,sqrt(2*hold*max(0,d-.35))):99}}
 const ahead=room(car.yaw,far),top=ahead<far?sqrt(2*hold*max(0,ahead-.35)):99
 if(abs(wrap(aim-car.yaw))>.9)return {aim,top:max(top,1.2)}
 const way=swerves.find(s=>room(aim+s,far)>=far)
 return {aim:way===undefined?aim:aim+way,top:way?max(top,1.6):top}
}
function advance(car:RidePose,push:number,aimed:number,dt:number,limit:number,l:number,wide:number,free:(x:number,z:number,yaw:number)=>boolean){
 const p=physics[car.id],axle=l*.31,base=axle*2,spin=p.mass*(l*l+wide*wide)/12
 const fx=sin(car.yaw),fz=cos(car.yaw),v=car.vx*fx+car.vz*fz,slide=car.vx*fz-car.vz*fx
 let along=0,side=0,torque=0
 const here=rampHeight(car.x,car.z)
 if(!car.air){
  const slope=(rampHeight(car.x+fx*.3,car.z+fz*.3)-here)/.3,uphill=slope>0&&slope<1?slope:0
  // The driver: which way to go, which gear, how much wheel, throttle or brake.
  let want=0,off=0
  if(push>.05){
   off=wrap(aimed-car.yaw)
   // Behind you and nearly at rest: back out on full lock, then drive on round.
   if(car.gear>0&&abs(off)>2.1&&abs(v)<.6&&car.run>=0){car.gear=-1;car.run=0}
   if(abs(v)<.5&&(car.gear<0||abs(off)>.45)){car.stuck+=dt;if(car.stuck>.6){car.gear=car.gear>0?-1:1;car.run=car.stuck=0}}else car.stuck=max(0,car.stuck-dt)
   if(car.gear<0&&(car.run>4.2||abs(off)<1.2&&car.run>1.6)){car.gear=1;car.run=-9}
   if(abs(off)<1)car.run=max(car.run,0)
   want=car.gear>0?abs(off)>2.1&&car.run>=0?0:push*(limit+(min(limit,4)-limit)*clamp((abs(off)-.3)/.6,0,1)):-min(3.4,limit)*push
  }else{car.gear=1;car.run=max(0,car.run);car.stuck=0}
  car.run+=abs(v)*dt
  // A steady hand asks no more of the front tyres than they can hold.
  const hold=atan(base*p.grip*gravity*.92/max(4,v*v)),lock=min(p.lock,hold)
  const aim=clamp(off*1.5,-lock,lock)*(car.gear<0?-1:1);car.steer+=clamp(aim-car.steer,-4.5*dt,4.5*dt)
  const weight=p.mass*gravity,ask=want-v,cap=weight*p.grip
  // Rear-wheel thrust from the engine, or brakes on every wheel.
  const pull=(v<0?-1:1)*want<abs(v)-.05||want*v<0
  let force=0
  if(push<=.05)force=-sign(v)*min(cap*.55,abs(v)*p.mass/dt)
  else if(pull)force=clamp(ask*p.mass/dt,-cap*.92,cap*.92)
  else force=sign(want)*min(p.power/max(2.5,abs(v)),cap*(car.id==='moto'?.72:.68),abs(ask)*p.mass*5)
  // Braking loads the front axle and accelerating the rear one.
  const shift=clamp(force*p.tall/base,-weight*.35,weight*.35),front=weight/2-shift,rear=weight/2+shift
  // Sideways, each axle pushes back as far as its tyres slip, up to the friction
  // circle; at walking pace the wheels simply roll where they point.
  const spare=sqrt(max(.04,1-(force/cap)**2)),q=max(1.4,abs(v)),stiff=9.5
  const slipF=atan2(slide+axle*car.w,q)-car.steer*sign(v||1),slipR=atan2(slide-axle*car.w,q)
  const Ff=-clamp(slipF*stiff*front,-front*p.grip*spare,front*p.grip*spare),Fr=-clamp(slipR*stiff*rear,-rear*p.grip*spare,rear*p.grip*spare)
  along=force-Ff*sin(car.steer)*sign(v||1)*.5-rolling*weight*clamp(v*4,-1,1)-weight*uphill*.96
  side=Ff*cos(car.steer)+Fr;torque=axle*(Ff*cos(car.steer)-Fr)
 }
 const wind=.5*airDensity*p.drag*hypot(car.vx,car.vz)
 car.vx+=((along*fx+side*fz)/p.mass-wind*car.vx/p.mass)*dt;car.vz+=((along*fz-side*fx)/p.mass-wind*car.vz/p.mass)*dt
 if(!car.air){
  car.w+=torque/spin*dt
  // Rolling without slipping is stiff to integrate below a few m/s; blend it in.
  const f=car.vx*fx+car.vz*fz,roll=1-clamp((abs(f)-1.5)/2.5,0,1)
  if(roll>0){const w=f*tan(car.steer)/base,k=roll*min(1,dt*22),s=car.vx*fz-car.vz*fx;car.w+=(w-car.w)*k;car.vx-=s*fz*k;car.vz+=s*fx*k}
  if(push<=.05&&hypot(car.vx,car.vz)<.06)car.vx=car.vz=car.w=0
 }
 const yaw=wrap(car.yaw+car.w*dt),x=car.x+car.vx*dt,z=car.z+car.vz*dt
 if(free(x,z,yaw)){car.x=x;car.z=z;car.yaw=yaw}
 else knock(car,p.mass,spin,l,dt,free)
 // Up and down: wheels follow the boards until the ground drops away faster
 // than a free fall, then only gravity acts.
 const ground=rampHeight(car.x,car.z),climb=(ground-car.y)/dt
 if(!car.air&&(ground>=car.y||climb>car.rise-gravity*dt-.5)&&climb>-9){car.rise=ground>0||here>0?climb:0;car.y=ground}
 else{
  car.air=true;car.rise-=gravity*dt;car.y+=car.rise*dt
  if(car.y<=ground){car.knock=max(car.knock,-car.rise);car.y=ground;car.air=car.rise<-2.4;car.rise=car.air?-car.rise*.2:0;if(!car.air)car.w*=.6}
 }
 car.speed=car.vx*sin(car.yaw)+car.vz*cos(car.yaw);car.s+=car.speed*dt
}
// Hit something solid: feel for the open side, take the impulse along it with a
// little bounce, scrape along the rest, and let the off-centre blow turn the car.
function knock(car:RidePose,mass:number,spin:number,l:number,dt:number,free:(x:number,z:number,yaw:number)=>boolean){
 let nx=0,nz=0
 for(const reach of [.06,.18,.4]){
  for(let i=0;i<12;i++){const a=i/12*PI*2;if(free(car.x+sin(a)*reach,car.z+cos(a)*reach,car.yaw)){nx+=sin(a);nz+=cos(a)}}
  if(hypot(nx,nz)>.5)break
 }
 const n=hypot(nx,nz)
 if(n<.5){car.vx=car.vz=0;if(free(car.x,car.z,wrap(car.yaw+car.w*dt)))car.yaw=wrap(car.yaw+car.w*dt);else car.w=0;return}
 nx/=n;nz/=n
 const into=car.vx*nx+car.vz*nz
 if(into<0){
  const hit=-1.18*into,fx=sin(car.yaw),fz=cos(car.yaw),arm=(abs(nx*fx+nz*fz)<.98?l*.36:0)*sign(car.speed||1)
  car.knock=max(car.knock,-into);car.vx+=nx*hit;car.vz+=nz*hit
  const tx=car.vx-nx*(car.vx*nx+car.vz*nz),tz=car.vz-nz*(car.vx*nx+car.vz*nz),rub=min(1,.3*hit/max(.01,hypot(tx,tz)));car.vx-=tx*rub*.5;car.vz-=tz*rub*.5
  car.w=clamp(car.w+arm*(nx*fz-nz*fx)*hit*mass/spin*.35,-2.4,2.4)
 }else car.w*=.5
 const x=car.x+car.vx*dt+nx*.012,z=car.z+car.vz*dt+nz*.012,yaw=wrap(car.yaw+car.w*dt)
 if(free(x,z,yaw)){car.x=x;car.z=z;car.yaw=yaw}else if(free(x,z,car.yaw)){car.x=x;car.z=z;car.w=0}
}
