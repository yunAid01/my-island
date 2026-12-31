import {boardWay,door,stageAt,type Spot3,type Way} from '../../world/island-bus/boarding.ts'
import type {Place} from '../../world/island-bus/lane.ts'
import {bayPlace} from '../../world/island-bus/lines/course.ts'
import {postOf,restAt,turnOf,type Act} from '../../world/island-bus/lines/rest.ts'
import {atBay,cornerOf,circleOf,crossed,lifted,lineOf,spotOf,wayBetween,type Node} from '../../world/island-bus/lines/yard-walk.ts'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {driverSeat,inBus} from '../../world/island-bus/seats.ts'
import {walkingGround} from '../../world/travel/journey.ts'

/** Where a driver is and what he does there; `says` is the word on his lips. */
export type Pose=Spot3&{yaw:number,walked:number,drive:boolean,act?:Act|'talk'|'laugh',wave:number,/** How far he turns his head. */glance:number,says?:{word:number,u:number}}
type Body={x:number,z:number}
const cushion=.6,stroll=1.2,called=2.7,hello=2.4
const flat=(a:Body,b:Body)=>Math.hypot(a.x-b.x,a.z-b.z)
const stand=(n:Node):Spot3=>{const q=spotOf(n);return {x:q.x,y:(walkingGround('home',0,q.x,q.z)??q.y)+lifted(n),z:q.z}}
// One driver for each line. He keeps to his break and only waves to whoever
// comes along; when his bus is wanted he walks to the door and sits down at the
// wheel, and at the end of the day he gets off the same way.
export function busCrew(){
 const all=lines.map((_,line)=>{
  const side=lines[line]!.base==='terminal'?1:-1,post=postOf(line),out:Node=side>0?`side${line}`:post
  // `from` is the corner he comes from or stands at, `path` what is still ahead.
  let seated=false,way:{way:Way,at:number,back:boolean}|undefined,from:Node=post,path:Node[]=[],goal:Node=post,last=-9,met=-99,near=false
  const p:Pose={...bayPlace(line),yaw:0,walked:0,drive:false,wave:0,glance:0}
  const turn=(yaw:number,dt:number)=>{const d=yaw-p.yaw;p.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7))}
  const put=(q:Spot3,yaw:number,dt:number)=>{p.walked=flat(q,p);p.x=q.x;p.y=q.y;p.z=q.z;turn(yaw,dt)}
  // On to the next corner or back to the last one, whichever is shorter.
  const route=(to:Node):Node[]=>{
   const next=path[0];if(!next)return [...wayBetween(from,to)]
   const long=(first:Node)=>[first,...wayBetween(first,to)].reduce<{l:number,at:Body}>((s,n)=>{const q=spotOf(n);return {l:s.l+flat(s.at,q),at:q}},{l:0,at:p}).l
   const first=long(from)<long(next)?from:next
   if(first===from)from=next
   return [first,...wayBetween(first,to)]
  }
  const atCorner=()=>flat(p,spotOf(from))<.3
  const kerb=():Spot3=>{const q=atBay(line,{u:side*1.45,v:door.z});return {x:q.x,y:walkingGround('home',0,q.x,q.z)??q.y,z:q.z}}
  return {
   pose:p,line,
   /** Whether he is about at all, not merely where he was last seen. */
   here:(t:number)=>t-last<1,
   /** Still on his way to the wheel, or down from it. */
   busy:(t:number)=>!!way&&t-last<1,
   atPost:()=>!seated&&!way&&!path.length&&from===post,
   /** Whose way he is in just now, on foot before the nose of a bus; not while he waits at the corner for it. */
   before:(t:number)=>t-last<1&&path[0]&&!way&&!seated&&!atCorner()?crossed(from,path[0]):undefined,
   /** In which circle he takes part in a talk. */
   talks:(t:number)=>t-last<1&&!seated&&!way&&!path.length&&p.act==='chat'?circleOf(from):undefined,
   turn,sits:()=>lifted(from)>0,
   /** `people` are the players around; `clear` tells whether a bus stays in its bay. */
   tick(bus:Place,driving:boolean,people:readonly Body[],seconds:number,t:number,clear:(line:number)=>boolean=()=>true,held=false){
    const base=driving?bus:bayPlace(line),gone=t-last>1||flat(p,base)>14,dt=Math.min(.1,Math.max(0,t-last));last=t
    const rest=restAt(line,seconds),taken=(n:Node)=>lifted(n)>0&&people.some(q=>flat(q,spotOf(n))<.7)
    const want:Node=!taken(rest.at)?rest.at:lineOf(rest.at)===line?post:`right${lineOf(rest.at)}`
    p.drive=false;p.act=p.says=undefined;p.wave=p.glance=0
    if(gone){
     // Nobody was looking: he is simply where he should be.
     way=undefined;path=[];seated=driving;from=goal=want
     if(!driving)Object.assign(p,stand(want),{yaw:bayPlace(line).yaw+rest.yaw,walked:0})
    }
    if(driving&&!seated&&!way){
     const back=route(out).map(stand);way={way:boardWay({x:p.x,y:p.y,z:p.z},[...back,kerb()],bus,side,driverSeat,cushion,called),at:t,back:false}
    }
    if(!driving&&seated&&!way){way={way:boardWay(stand(out),[kerb()],bus,side,driverSeat,cushion,1.6),at:t,back:true};seated=false}
    if(way){
     const s=stageAt(way.way,t-way.at,way.back);put(s,s.yaw,dt)
     if(s.done){seated=!way.back;way=undefined;from=goal=out;path=[]}
     return
    }
    if(seated){const w=inBus(bus,driverSeat,cushion);p.x=w.x;p.y=w.y;p.z=w.z;p.yaw=bus.yaw;p.walked=0;p.drive=true;return}
    if(want!==goal){path=route(want);goal=want}
    const guest=people.reduce<Body|undefined>((a,q)=>!a||flat(q,p)<flat(a,p)?q:a,undefined),far=guest?flat(guest,p):99
    const close=far<(near?hello+.6:hello);if(close&&!near&&t-met>9)met=t;near=close
    const greets=!!guest&&far<hello+.6&&(t-met<1.8||held),facing=guest&&Math.atan2(guest.x-p.x,guest.z-p.z)
    const sits=lifted(from)>0&&!path.length
    if(greets){p.wave=1;if(sits)put(p,p.yaw,dt);else put(p,facing!,dt);return}
    const q=path[0]
    if(q){
     const to=stand(q),over=crossed(from,q),ahead=Math.atan2(to.x-p.x,to.z-p.z),blocked=far<.95&&Math.cos(facing!-ahead)>.3
     // He waits for a bus that is about to go, and for whoever stands in his way,
     // but never before its nose, where it would have to wait for him.
     if(over===undefined?blocked:atCorner()&&(blocked||over!==line&&!clear(over))){put(p,ahead,dt);return}
     const l=flat(to,p),go=Math.min(l,stroll*dt),u=l>.001?go/l:1
     put({x:p.x+(to.x-p.x)*u,y:p.y+(to.y-p.y)*u,z:p.z+(to.z-p.z)*u},l>.03?ahead:p.yaw,dt)
     if(l-go<.01){from=q;path.shift()}
     return
    }
    put(p,rest.act==='chat'&&!sits?p.yaw:bayPlace(line).yaw+rest.yaw,dt);p.act=cornerOf(from)===cornerOf(rest.at)?rest.act:'stand'
   }
  }
 })
 return Object.assign(all,{
  /** Whoever stands together talks in turns; the others look at him, nod and laugh. */
  gather(seconds:number,t:number,dt:number){
   for(const group of new Set(all.map(m=>m.talks(t)))){
    if(group===undefined)continue
    const here=all.filter(m=>m.talks(t)===group);if(!here.length)continue
    // The first to come has a cup until the next one is there.
    if(here.length<2){here[0]!.pose.act='sip';continue}
    const now=turnOf(group,here.length,seconds),him=here[now.who]!.pose
    here.forEach((m,i)=>{
     const {pose}=m,others=here.filter(o=>o!==m).map(o=>o.pose),to=i===now.who?{x:others.reduce((s,o)=>s+o.x,0)/others.length,z:others.reduce((s,o)=>s+o.z,0)/others.length}:him
     const yaw=Math.atan2(to.x-pose.x,to.z-pose.z),off=yaw-pose.yaw
     if(m.sits())pose.glance=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(off),Math.cos(off))));else m.turn(yaw,dt)
     if(i===now.who){pose.act='talk';pose.says={word:now.word,u:now.u}}else pose.act=now.laugh?'laugh':'chat'
    })
   }
  }
 })
}
