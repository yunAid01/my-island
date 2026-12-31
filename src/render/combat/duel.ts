import * as T from 'three'
import {dizzyLeft,fighting,heartRules,hurt,mend,newHearts} from '../../world/combat/hearts.ts'
import {ouches,ouchOf,ouchRules} from '../../world/combat/ouch.ts'
import {healthOf} from '../wildlife/wild-health.ts'
import {heartBar} from './heart-bar.ts'
import {busy,calmDown,gooColor,now,provoked,ring,stand} from './foes.ts'
import {told} from './friend-fight.ts'
import {hurtPose,hurting,ouch,recovered} from './hurt-pose.ts'
import {impact} from './impact.ts'
import {strikeSound} from './strike-sound.ts'
import {woozyPose} from './woozy.ts'

let hearts=newHearts(),key='',bar:ReturnType<typeof heartBar>|undefined,eaten=-9,shove={x:0,z:0,at:-9,hold:0,push:0},hurts=0
const friends=new Map<T.Object3D,number>(),you=new T.Vector3(),near=new T.Vector3()
let seen=0,watch:ReturnType<typeof setInterval>|undefined
function leave(){clearInterval(watch);watch=undefined;bar?.hide();calmDown();ring.hunter=undefined}
/** A blow the hunter gave: the fight goes on, and an attack being drawn up may break. */
export function gave(model:T.Object3D,root:T.Object3D){
 if(root!==ring.hunter?.actor)return
 fighting(hearts,now());provoked(model);told.struck(model as T.Group)
}
function closest(root:T.Object3D,t:number){
 let best=Infinity;root.getWorldPosition(you)
 for(const [o,seen] of friends){if(t-seen>1||!o.parent){friends.delete(o);continue}if(o!==root&&o.visible){o.getWorldPosition(near);best=Math.min(best,Math.hypot(near.x-you.x,near.z-you.z))}}
 return best
}
impact.duel=h=>{
 if(!h){if(ring.hunter)leave();key='';return false}
 const t=now(),fresh=h.key!==key;ring.hunter=h;seen=t;stand(h.actor.parent!)
 // Sailing away or opening another scene stops these calls, and the hearts go with them.
 watch??=setInterval(()=>{if(now()-seen>.6)leave()},400)
 // Every visit starts with all five hearts, however the last one ended.
 if(fresh){key=h.key;hearts=newHearts();calmDown()}
 if(typeof document!=='undefined')bar??=heartBar(document.getElementById('game')??document.body,heartRules.full)
 const from=ring.landed;ring.landed=undefined;let struck=false
 if(from){
  const got=hurt(hearts,t)
  if(got!=='safe'){
   struck=true;h.actor.getWorldPosition(you)
   const dx=you.x-from.x,dz=you.z-from.z,d=Math.hypot(dx,dz),yaw=h.actor.rotation.y,ux=d>.05?dx/d:-Math.sin(yaw),uz=d>.05?dz/d:-Math.cos(yaw)
   const ahead=-(ux*Math.sin(yaw)+uz*Math.cos(yaw)),side=ux*Math.cos(yaw)-uz*Math.sin(yaw)>0?-1:1,kind=ouchOf(from.style,ahead,from.strong),{hold,push}=ouchRules[kind]
   // Thrown off its feet, a figure faces what threw it, so that it lands on its seat and not on its nose.
   if(kind==='launch')h.actor.rotation.y=Math.atan2(-ux,-uz)
   shove={x:ux,z:uz,at:t,hold,push};if(got!=='down')ouch(h.actor,kind,side);told.hurt(hurts=(hurts+1)%1000,ouches.indexOf(kind),side);strikeSound('hurt');bar?.flash()
   ring.scraps?.splash(you.x-ux*.3,you.y+.8,you.z-uz*.3,kind==='splat'?gooColor():0xffd34d,kind==='splat'?14:9,.8,t)
   if(got==='down'){h.notice('목숨이 다 떨어졌어! 어질어질… 친구가 곁에 오면 바로 일어날 수 있어.');if(h.alone)for(const model of busy.keys()){const f=healthOf(model);f?.sync(Math.min(f.maxHp,f.hp+Math.ceil(f.maxHp*.34)))}}
  }
 }
 const back=mend(hearts,t,{friend:h.online&&hearts.left<=0?closest(h.actor,t):Infinity,eating:t-eaten<.4})
 if(back==='helped')h.notice('친구가 일으켜 줬어! 목숨이 모두 돌아왔어.');else if(back==='up')h.notice('휴, 정신을 차렸어. 바닥에 붉은 표시가 생기면 얼른 비켜서자!')
 const left=dizzyLeft(hearts,t);bar?.show(hearts.left,left?'어질어질 '+Math.ceil(left)+'초':'')
 ring.fair=hearts.left>0&&t>=hearts.safeUntil;ring.scraps?.tick(t)
 return struck
}
impact.dizzy=()=>ring.hunter?dizzyLeft(hearts,now()):0
impact.sway=drift=>{
 if(!ring.hunter)return drift
 const age=now()-shove.at,long=shove.push>4?.42:.24,k=age<long?shove.push*(1-age/long):0
 if(impact.dizzy!())return {...drift,x:0,z:0,fall:true}
 return k||age<shove.hold?{...drift,x:drift.x+shove.x*k,z:drift.z+shove.z*k,hold:age<shove.hold}:drift
}
impact.pose=(root,body)=>{
 impact.settle?.(root)
 // An island page runs its own hearts and leaves word on the figure.
 const {woozy,flinched,cue}=root.userData as {woozy?:boolean,flinched?:number,cue?:Parameters<typeof strikeSound>[0]}
 if(flinched){ouch(root,flinched>0?'stagger':'stumble');delete root.userData.flinched}
 if(cue){strikeSound(cue);delete root.userData.cue}
 if(root.parent)friends.set(root,now())
 const down=!!woozy||root===ring.hunter?.actor&&hearts.left<=0;if(down)recovered(root)
 woozyPose(root,body,now(),down);if(!down)hurtPose(root,body)
}
impact.eat=root=>{if(root===ring.hunter?.actor)eaten=now()}
impact.hurting=root=>!!hurting(root)
