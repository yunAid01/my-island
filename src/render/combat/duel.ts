import * as T from 'three'
import {dizzyLeft,fighting,heartRules,hurt,mend,newHearts} from '../../world/combat/hearts.ts'
import {caught,newTemper,prowl,prowlPose,startle,temperRules,type Temper} from '../../world/combat/temper.ts'
import {healthOf} from '../wildlife/wild-health.ts'
import {heartBar} from './heart-bar.ts'
import {impact,type Hunter} from './impact.ts'
import {pounceMark} from './pounce-mark.ts'
import {strikeSound} from './strike-sound.ts'
import {flinch,woozyPose} from './woozy.ts'

let hunter:Hunter|undefined,hearts=newHearts(),key='',bar:ReturnType<typeof heartBar>|undefined,mark:ReturnType<typeof pounceMark>|undefined
let foe:T.Group|undefined,landed:{x:number,z:number}|undefined,eaten=-9,shove={x:0,z:0,at:-9}
const tempers=new WeakMap<T.Object3D,Temper>(),friends=new Map<T.Object3D,number>(),here=new T.Vector3(),you=new T.Vector3(),near=new T.Vector3(),wide=new T.Vector3()
const now=()=>performance.now()/1000
let seen=0,watch:ReturnType<typeof setInterval>|undefined
function leave(){clearInterval(watch);watch=undefined;bar?.hide();mark?.hide();hunter=undefined;foe=undefined}
/** A blow the hunter gave: the fight goes on, and a pounce being drawn up may break. */
export function gave(model:T.Object3D,root:T.Object3D){
 if(root!==hunter?.actor)return
 fighting(hearts,now());const m=tempers.get(model);if(m)startle(m,now())
}
/** One wild monster's own turn, added to wherever its patrol has put it. */
export function prowlModel(model:T.Group,reeling:boolean){
 const health=healthOf(model),h=hunter;if(!health||!h)return
 let m=tempers.get(model);if(!m)tempers.set(model,m=newTemper(now()))
 const t=now();model.getWorldPosition(here);h.actor.getWorldPosition(you)
 if(!health.hp||!model.visible){if(foe===model){foe=undefined;mark?.hide()}m.phase='calm';m.at=t;return}
 const girth=health.reach*.55,free=!foe||foe===model
 const fair=h.armed&&free&&hearts.left>0&&t>=hearts.safeUntil&&Math.abs(here.y-you.y)<4&&!(reeling&&m.phase==='calm'&&!m.grit)
 const said=prowl(m,t,here,h.armed||m.phase!=='calm'?you:undefined,fair),busy=m.phase==='tell'||m.phase==='pounce'
 if(busy)foe=model;else if(foe===model){foe=undefined;mark?.hide()}
 if(busy){const age=t-m.at,told=m.phase==='pounce';mark??=pounceMark(h.actor.parent!);mark.draw(m.aim.x,you.y,m.aim.z,temperRules.wide+girth,told?1:age/temperRules.tell,told||age>=temperRules.lock,h.ground)}
 if(said==='bite'&&caught(m,you,girth))landed={x:here.x,z:here.z}
 const p=prowlPose(m,t),far=Math.hypot(m.aim.x-here.x,m.aim.z-here.z),run=Math.min(temperRules.leap,Math.max(0,far-.55-girth)),k=p.out*run/Math.max(.01,far)
 if(!p.out&&!p.squash&&!p.shiver)return
 model.parent!.getWorldScale(wide)
 const yaw=Math.atan2(m.aim.x-here.x,m.aim.z-here.z)
 model.position.x+=((m.aim.x-here.x)*k+p.shiver*Math.cos(yaw))/wide.x;model.position.z+=((m.aim.z-here.z)*k-p.shiver*Math.sin(yaw))/wide.z;model.position.y+=p.up/wide.y
 model.rotation.y=yaw;model.rotateX(p.tip);model.scale.x*=1+p.squash*.7;model.scale.y*=1-p.squash;model.scale.z*=1+p.squash*.7
}
function closest(root:T.Object3D,t:number){
 let best=Infinity;root.getWorldPosition(you)
 for(const [o,seen] of friends){if(t-seen>1||!o.parent){friends.delete(o);continue}if(o!==root&&o.visible){o.getWorldPosition(near);best=Math.min(best,Math.hypot(near.x-you.x,near.z-you.z))}}
 return best
}
impact.duel=h=>{
 if(!h){if(hunter)leave();key='';return false}
 const t=now(),fresh=h.key!==key;hunter=h;seen=t
 // Sailing away or opening another scene stops these calls, and the hearts go with them.
 watch??=setInterval(()=>{if(now()-seen>.6)leave()},400)
 // Every visit starts with all five hearts, however the last one ended.
 if(fresh){key=h.key;hearts=newHearts();foe=undefined;landed=undefined;mark?.hide()}
 if(typeof document!=='undefined')bar??=heartBar(document.getElementById('game')??document.body,heartRules.full)
 const from=landed;landed=undefined;let struck=false
 if(from){
  const got=hurt(hearts,t)
  if(got!=='safe'){
   struck=true;h.actor.getWorldPosition(you)
   const dx=you.x-from.x,dz=you.z-from.z,d=Math.hypot(dx,dz)||1,yaw=h.actor.rotation.y
   shove={x:dx/d,z:dz/d,at:t};flinch(h.actor,t,Math.sign(-(dx*Math.sin(yaw)+dz*Math.cos(yaw)))||1);strikeSound('hurt')
   if(got==='down'){h.notice('하트가 다 떨어졌어! 어질어질… 친구가 곁에 오면 바로 일어날 수 있어.');if(h.alone&&foe){const f=healthOf(foe);f?.sync(Math.min(f.maxHp,f.hp+Math.ceil(f.maxHp*.34)))}}
  }
 }
 const back=mend(hearts,t,{friend:h.online&&hearts.left<=0?closest(h.actor,t):Infinity,eating:t-eaten<.4})
 if(back==='helped')h.notice('친구가 일으켜 줬어! 하트가 모두 돌아왔어.');else if(back==='up')h.notice('휴, 정신을 차렸어. 바닥에 붉은 원이 생기면 얼른 비켜서자!')
 const left=dizzyLeft(hearts,t);bar?.show(hearts.left,left?'어질어질 '+Math.ceil(left)+'초':'')
 return struck
}
impact.dizzy=()=>hunter?dizzyLeft(hearts,now()):0
impact.sway=drift=>{
 if(!hunter)return drift
 const age=now()-shove.at,k=age<.24?2.1*(1-age/.24):0
 if(impact.dizzy!())return {...drift,x:0,z:0,fall:true}
 return k?{...drift,x:drift.x+shove.x*k,z:drift.z+shove.z*k}:drift
}
impact.pose=(root,body)=>{
 // An island page runs its own hearts and leaves word on the figure.
 const {woozy,flinched,cue}=root.userData as {woozy?:boolean,flinched?:number,cue?:Parameters<typeof strikeSound>[0]}
 if(flinched){flinch(root,now(),flinched);delete root.userData.flinched}
 if(cue){strikeSound(cue);delete root.userData.cue}
 if(root.parent)friends.set(root,now())
 woozyPose(root,body,now(),!!woozy||root===hunter?.actor&&hearts.left<=0)
}
impact.eat=root=>{if(root===hunter?.actor)eaten=now()}
