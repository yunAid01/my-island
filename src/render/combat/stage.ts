import * as T from 'three'
import type {Weapon} from '../../world/forge/equipment.ts'
import {contact,drawnAge,hitStop} from '../../world/combat/beat.ts'
import {movesOf,nextMove,styleOf,type Move,type Style} from '../../world/combat/moves.ts'
import {fallLength,fallTime,reelAt,reelLength,type Blow,type Reel} from '../../world/combat/reel.ts'
import {braceMonster} from '../monsters/monster.ts'
import {healthOf} from '../wildlife/wild-health.ts'
import {fallOf} from '../../world/combat/falls.ts'
import {glows} from './blade-glow.ts'
import {gave} from './duel.ts'
import {prowlModel,ring} from './foes.ts'
import {told} from './friend-fight.ts'
import {recovered} from './hurt-pose.ts'
import {impact} from './impact.ts'
import {posedMove,tips,type Fighter,type Reach} from './move-pose.ts'
import {reelPose} from './reel-pose.ts'
import {restore,still,towards,type Still} from './settle.ts'
import {strikeLight} from './strike-light.ts'
import {strikeSound} from './strike-sound.ts'

/** `y` is how high the middle of the body floats over the model's own origin. */
type Target={model:T.Object3D,y:number,r:number}
type Bout={seen:T.Vector3,index:number,at:number,age:number,style:Style,move:Move,fighter:Fighter,drawn:number,cuts:number,from?:Still,bare?:Still,last?:Still,target?:Target,reach:Reach,swished:boolean,bitten:boolean}
type Hurt=Blow&{at:number,yaw:number,from?:Reel,popped?:boolean}
const bouts=new WeakMap<T.Object3D,Bout>(),hurts=new WeakMap<T.Object3D,Hurt>(),lights=new WeakMap<T.Object3D,ReturnType<typeof strikeLight>>()
const tip=new T.Vector3(),heel=new T.Vector3(),box=new T.Box3(),part=new T.Box3(),size=new T.Vector3(),axis=new T.Vector3(),none:Reach={step:0,side:0,rise:0,dip:0}
/** The longest lunge, and a little more towards somebody the rules already count as hit. */
const longest=1.9,certain=2.9,spotted=new T.Vector3()
const clock=()=>performance.now()/1000

const shown=(o:T.Object3D|null)=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
/** The monster in front of the fighter, measured from the body that is really drawn. */
function seek(root:T.Object3D,reach:number,only?:T.Object3D):Target|undefined{
 let top:T.Object3D=root,best:Target|undefined,near=Infinity;while(top.parent)top=top.parent
 const me=root.getWorldPosition(new T.Vector3()),yaw=root.rotation.y
 top.traverse(o=>{
  if(o.name!=='monster-body'&&o.name!=='foe-body')return
  const model=o.parent;if(!model||only&&model!==only||!shown(model)||model.userData.out||hurts.get(model)?.fatal)return
  model.getWorldPosition(tip);const dx=tip.x-me.x,dz=tip.z-me.z,far=Math.hypot(dx,dz)
  if(far>7||Math.abs(tip.y-me.y)>5||Math.cos(Math.atan2(dx,dz)-yaw)<.55)return
  box.makeEmpty();o.updateWorldMatrix(true,true)
  o.traverse(q=>{const m=q as T.Mesh;if(!m.geometry||q.name==='impact'||/wing|tail/.test(q.name))return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();box.union(part.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld))})
  if(box.isEmpty())return
  box.getSize(size);const r=Math.max(.16,Math.min(size.x,size.z)*.36),gap=far-r
  if(gap<near&&gap<reach+2.1){near=gap;best={model,y:(box.min.y+box.max.y)/2-tip.y,r}}
 })
 return best
}
const inside=(root:T.Object3D,t:Target,out:T.Vector3)=>{t.model.getWorldPosition(out);out.y+=t.y;return root.worldToLocal(out)}
/** How far to step in so that the point ends up inside the target, found by striking the pose once. */
function measure(root:T.Object3D,f:Fighter,move:Move,target:Target):Reach|undefined{
 posedMove(f,move,contact,none);root.updateWorldMatrix(true,true)
 root.worldToLocal(f.grip.localToWorld(tip.set(0,0,tips[move.weapon])));inside(root,target,heel)
 const step=heel.z-target.r*(target.r>.6?.9:.55)/(root.scale.x||1)-tip.z,over=heel.y-tip.y
 if(step>(root.userData.aim?certain:longest))return
 // A little higher is reached by pointing up; only what is really above takes a leap.
 const up=T.MathUtils.clamp(over,0,.34)
 return {step:Math.max(-.35,step),side:T.MathUtils.clamp(heel.x-tip.x,-.8,.8),rise:T.MathUtils.clamp(over-up,0,1.5),dip:Math.min(.4,Math.max(0,-over)/tips[move.weapon])-up/tips[move.weapon]}
}
function hurt(model:T.Object3D,move:Move,yaw:number){
 const health=healthOf(model as T.Group)
 const heavy=1+.08*Math.max(0,(health?.worth??5)-5)
 hurts.set(model,{at:clock(),yaw,shove:move.shove,lift:move.lift,push:move.shove?.55:.8,weight:heavy,fatal:health?.hp===0,fall:way(model)})
}
/** How this one goes when it is beaten. */
function way(model:T.Object3D){const h=healthOf(model as T.Group),n=h?.nature;return n&&fallOf(n.slot,h.life,n.flies,n.boss)}
impact.reeling=model=>{const h=hurts.get(model);return !!h&&clock()-h.at<1.6}
impact.fall=(model,fresh)=>{
 let h=hurts.get(model)
 if(!h){if(!fresh)return false;hurts.set(model,h={at:clock()-hitStop,yaw:model.rotation.y+Math.PI,shove:0,lift:0,push:.8,weight:1+.08*Math.max(0,(healthOf(model)?.worth??5)-5),fatal:true,fall:way(model)});strikeSound('fall')}
 if(!h.fatal){h.from=reelAt(clock()-h.at,h);h.fatal=true;h.at=clock()-hitStop;strikeSound('fall')}
 return clock()-h.at<fallTime(h)+hitStop
}
/** The scale a monster was given on its island, kept from before anybody touched it. */
const bases=new WeakMap<T.Object3D,T.Vector3>()
impact.after=model=>{
 let base=bases.get(model);if(!base)bases.set(model,base=model.scale.clone())
 model.rotation.x=model.rotation.z=0;model.scale.copy(base)
 prowlModel(model,impact.reeling!(model));recoil(model)
}
function recoil(model:T.Group){
 const h=hurts.get(model);if(!h)return
 const age=clock()-h.at,done=age>=(h.fatal?fallTime(h)+hitStop:reelLength)
 // Whoever is out stays out of sight until the encounter puts it back on its feet.
 if(done&&(!h.fatal||!model.visible||healthOf(model)?.hp)){hurts.delete(model);return}
 const r=reelAt(age,h)
 if(h.from){const rest=1-Math.min(1,age/fallLength);r.back+=h.from.back;r.side+=h.from.side;r.up+=h.from.up*rest;r.tip+=h.from.tip*rest;r.lean+=h.from.lean*rest}
 reelPose(model,r,h.yaw)
 if(h.fatal&&h.fall&&!h.popped&&age>=fallTime(h)-.1){h.popped=true;model.getWorldPosition(spotted);const big=1+(healthOf(model)?.reach??0);ring.scraps?.splash(spotted.x,spotted.y+.3,spotted.z,0xffe27a,h.fall==='grand'?26:13,big,clock())}
}
/** What a figure swings right now, read from the weapon that is really in its mitten. */
const heldStyle=(f:Fighter,weapon:Weapon)=>styleOf(weapon,String(f.grip.userData.relic??'').split(':')[0])
const strokes=new WeakMap<T.Object3D,{style:Style,index:number,at:number}>()
impact.begin=(root,weapon,relic)=>{
 const style=styleOf(weapon,relic),was=strokes.get(root),at=clock(),index=nextMove(style,was?.style===style?was:undefined,at)
 strokes.set(root,{style,index,at});root.userData.move=index;told.move(index)
}
/** How long a figure takes to come back from its last blow. The next one starts from there instead. */
const settling=.26
impact.settle=root=>{
 const b=bouts.get(root);if(!b?.last)return
 const rest=clock()-b.drawn;if(rest>=settling){b.last=b.bare=undefined;lights.get(root)?.hide();return}
 b.bare=still(b.fighter);towards(b.last,1-T.MathUtils.smoothstep(rest,0,settling))
}
/** Draws one frame of a blow, and lets it land on the very frame the edge arrives. */
export function strikeFrame(root:T.Object3D,fighter:Fighter,weapon:Weapon,age:number){
 let bout=bouts.get(root);const now=clock(),scene=root.parent??root
 let light=lights.get(root);if(!light)lights.set(root,light=strikeLight(scene))
 if(!bout||age<bout.age||now-bout.at>1){
  const style=heldStyle(fighter,weapon),set=movesOf(style),said=root.userData.move as number|undefined
  const index=said===undefined?nextMove(style,bout?.style===style?bout:undefined,now):said%set.length,move=set[index]!
  // Between two frames of a string there is no rest: the wind-up grows out of the pose the last blow ended in.
  const bare=bout?.bare,from=bare&&bout?.move.weapon===weapon?still(fighter):undefined
  bout={seen:new T.Vector3(),index,at:now-age,age,style,move,fighter,drawn:now,cuts:0,from,bare,reach:none,swished:false,bitten:age>contact+.12}
  // A hunter whose rules already know whom this swing reaches says so; the drawn blow must agree.
  const aim=root.userData.aim as T.Object3D|null|undefined,target=bout.bitten||aim===null?undefined:seek(root,tips[weapon],aim)
  if(target){const pose=still(fighter),reach=measure(root,fighter,move,target);restore(pose);if(reach){bout.reach=reach;bout.target=target;inside(root,target,bout.seen);if(healthOf(target.model as T.Group))braceMonster(target.model as T.Group)}}
  bouts.set(root,bout);light.begin(glows[style]);recovered(root)
 }
 bout.age=age;if(bout.bare){restore(bout.bare);bout.bare=undefined}if(bout.from)towards(bout.from,1)
 if(bout.target&&!bout.bitten){
  // Either of them may still be moving, so the step keeps reaching for the body.
  inside(root,bout.target,tip);bout.reach.step=Math.max(-.35,bout.reach.step+tip.z-bout.seen.z);bout.reach.side+=tip.x-bout.seen.x;bout.reach.rise=T.MathUtils.clamp(bout.reach.rise+tip.y-bout.seen.y,0,1.5);bout.seen.copy(tip)
  if(bout.reach.step>(root.userData.aim?certain:longest)||Math.abs(bout.reach.side)>1.2||!shown(bout.target.model)){bout.target=undefined;bout.reach=none}
 }
 const {move,target}=bout,drawn=drawnAge(age,!!target)
 posedMove(fighter,move,drawn,bout.reach);root.updateWorldMatrix(true,true)
 scene.worldToLocal(fighter.grip.localToWorld(tip.set(0,0,tips[weapon])));scene.worldToLocal(fighter.grip.localToWorld(heel.set(0,0,weapon==='spear'?1.15:.3)))
 if(!bout.swished&&age>.13){bout.swished=true;strikeSound('swish',weapon==='spear')}
 if(!bout.bitten&&age>=contact){
  bout.bitten=true
  if(target){
   const yaw=root.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw)
   // An island page keeps its own monsters, and reads there that one of them was struck.
   target.model.userData.blow={yaw,shove:move.shove,lift:move.lift,push:move.shove?.55:.8}
   hurt(target.model,move,yaw);gave(target.model,root)
   axis.set(s*.8+c*move.shove*.7,Math.max(-.2,move.lift*.8),c*.8-s*move.shove*.7)
   // The burst opens where the edge went in, on the near side of the body.
   light.bite(spotted.set(tip.x-s*.26,tip.y+.04,tip.z-c*.26),axis);strikeSound(weapon,!move.shove)
   if(healthOf(target.model as T.Group)?.hp===0)strikeSound('fall')
  }
 }
 // A flourish with a further cut in it is heard as well.
 const cuts=move.keys.filter((k,i)=>k.cut&&drawn>=move.keys[i-1]!.t).length
 if(cuts>bout.cuts)strikeSound('swish',weapon==='spear',true)
 bout.cuts=cuts;bout.drawn=now;bout.last=still(fighter)
 light.edge(tip,heel,drawn);light.spark(age,move.shove?1:1.15)
}
