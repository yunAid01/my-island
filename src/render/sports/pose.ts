import * as T from 'three'
import type {Sport} from '../../world/sports/courts.ts'

export type Rig={body:T.Group,head:T.Group,arms:readonly T.Group[],legs:readonly T.Group[]}
export type Move=''|'stroke'|'serve'|'shoot'|'grab'|'kick'|'joy'
export const moveTime:Record<Exclude<Move,''>,number>={stroke:.5,serve:.75,shoot:.6,grab:.45,kick:.45,joy:1.5}
const {smoothstep:s}=T.MathUtils
/** Laid over the walking pose, so legs keep running while the arms play. */
export function sportPose({body,head,arms,legs}:Rig,sport:Sport,has:boolean,move:Move,age:number,t:number,charge?:number){
 const [right,left]=arms as [T.Group,T.Group]
 if(sport==='tennis'){right.rotation.set(-1.05,.1,-.42);left.rotation.x-=.35}
 else if(has&&sport==='hoops')right.rotation.set(-.95+.34*Math.sin(t*11),0,-.18)
 if(charge!==undefined&&sport==='hoops'){
  // Down into the knees, then up to the top of the jump.
  const up=s(charge,.12,.6),dip=s(charge,0,.12)*(1-up),lift=.5*Math.sin(Math.PI*Math.min(1,charge*.83))*up
  body.position.y+=lift-.1*dip;body.rotation.x=.12*dip
  for(const [i,arm] of arms.entries())arm.rotation.set(-1.4-1.35*up,0,(i?-1:1)*.36)
  legs.forEach((l,i)=>{l.rotation.x=(i?.3:-.2)*lift});return
 }
 if(charge!==undefined&&sport==='futsal'){legs[0]!.rotation.x=.85*charge;body.rotation.x+=.08*charge;left.rotation.x=-.7*charge}
 if(!move||age<0||age>moveTime[move])return
 const u=age/moveTime[move],end=1-s(u,.62,1)
 if(move==='stroke'){
  const back=1-s(u,.02,.2),through=s(u,.1,.5)
  body.rotation.y+=(-.5*back+.95*through)*end;right.rotation.set(-1.25-.25*through*end,(-1.1*back+1.75*through)*end,-.75+.55*through*end);head.rotation.y-=.4*through*end
 }else if(move==='serve'){
  const up=s(u,0,.3),hit=s(u,.34,.55)
  right.rotation.set((-3.35*up+1.95*hit)*end-1.05*(1-end),0,-.2);left.rotation.x=-2.6*up*(1-hit);body.rotation.x+=(-.16*up+.42*hit)*end;body.position.y+=.13*Math.sin(Math.PI*s(u,.2,.7))
 }else if(move==='shoot'){
  for(const [i,arm] of arms.entries())arm.rotation.set(-2.75+.55*s(u,0,.4)+1.5*s(u,.6,1),0,(i?-1:1)*.3)
  body.position.y+=.34*(1-s(u,0,.55))
 }else if(move==='grab'){
  const out=Math.sin(Math.PI*Math.min(1,u*1.2))
  right.rotation.set(-1.5*out,0,.1);body.rotation.x+=.3*out
 }else if(move==='kick'){
  const back=1-s(u,0,.2),go=s(u,.05,.35)
  legs[0]!.rotation.x=(.8*back-1.25*go)*end;body.rotation.x-=.14*go*end;left.rotation.x=-.9*go*end;right.rotation.x=.7*go*end
 }else{
  const hop=Math.abs(Math.sin(u*Math.PI*3))*end
  body.position.y+=.26*hop;for(const [i,arm] of arms.entries())arm.rotation.set(-2.7*end,0,(i?1:-1)*(.3+.2*hop))
 }
}
