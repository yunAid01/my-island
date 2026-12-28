// How anything with wheels moves on the islands: the wheels only roll the way
// they point, corners shed speed, and nothing passes through anything.
export type Wheels={x:number,y:number,z:number,yaw:number,speed:number,steer:number,tilt:number,far:number}
export type Rig={top:number,pull:number,turn:number,long:number,wide:number}
export type World={height:(x:number,z:number,from:number)=>number|undefined,ray:(o:{x:number,y:number,z:number},d:{x:number,y:number,z:number},far:number)=>{t:number,x:number,z:number}|null,sea:number}
export const parked=(x:number,y:number,z:number,yaw:number):Wheels=>({x,y,z,yaw,speed:0,steer:0,tilt:0,far:0})
const toward=(now:number,to:number,step:number)=>now+Math.max(-step,Math.min(step,to-now))
/** gas and wheel run from -1 to 1. Answers how hard it hit something, in metres a second. */
export function roll(w:Wheels,r:Rig,gas:number,wheel:number,brake:boolean,dt:number,world:World,busy:(x:number,z:number,yaw:number)=>boolean=()=>false){
 w.steer=toward(w.steer,wheel,dt*4.5)
 const against=gas*w.speed<0
 if(brake)w.speed=toward(w.speed,0,dt*r.pull*2.6)
 else if(gas)w.speed=toward(w.speed,gas>0?gas*r.top:gas*r.top*.32,dt*r.pull*(against?2.4:1-.55*Math.abs(w.speed)/r.top))
 else w.speed=toward(w.speed,0,dt*(1.4+Math.abs(w.speed)*.22))
 // A slow car turns tightly and a fast one widely; a standing one not at all.
 const v=Math.abs(w.speed),grip=v<3?v/3:1/(1+(v-3)*.05)
 const yaw=w.yaw-w.steer*r.turn*grip*Math.sign(w.speed||1)*dt
 const step=w.speed*dt;if(Math.abs(step)<1e-5)return 0
 const nose=Math.sign(step),half=r.long/2,sx=Math.sin(yaw),cz=Math.cos(yaw)
 const x=w.x+sx*step,z=w.z+cz*step,stop=(bounce:number)=>{const hit=Math.abs(w.speed);w.speed=-w.speed*bounce;return hit}
 for(const side of [-1,0,1]){
  const o={x:w.x+cz*side*r.wide*.45,y:w.y+.7,z:w.z-sx*side*r.wide*.45},hit=world.ray(o,{x:sx*nose,y:0,z:cz*nose},half+Math.abs(step)+.1)
  if(!hit)continue
  // A glancing touch slides along the wall; a square one stops the car.
  const square=Math.abs(sx*hit.x+cz*hit.z)
  if(square<.55){w.yaw=yaw+Math.sign((hit.x*cz-hit.z*sx)*nose||1)*dt*2.4;w.speed*=1-dt*2;return 0}
  return stop(.22)
 }
 const at=(q:number)=>world.height(x+sx*half*q,z+cz*half*q,w.y+1.1)
 const mid=at(0),front=at(1),back=at(-1)
 if(mid===undefined||front===undefined||back===undefined||Math.min(mid,front,back)<world.sea+.15||Math.max(front,back,mid)-w.y>.85||Math.min(front,back,mid)<w.y-1.3)return stop(.15)
 if(busy(x,z,yaw))return stop(.25)
 w.x=x;w.z=z;w.yaw=yaw;w.far+=step
 const ground=Math.max(mid,(front+back)/2),k=1-Math.exp(-dt*16);w.y+=(ground-w.y)*k;w.tilt+=(Math.atan2(front-back,r.long)-w.tilt)*k
 return 0
}
