import * as T from 'three'
import {apart,manners,together} from '../../world/combat/manners.ts'
import {caught,mannerOf,newTemper,prowl,prowlPose,stands,startle,type Temper} from '../../world/combat/temper.ts'
import type {Style} from '../../world/monsters/roster.ts'
import {islandTrees} from '../../world/land/island-trees.ts'
import {ids,type Region} from '../../world/land/terrain.ts'
import {healthOf} from '../wildlife/wild-health.ts'
import {debris} from './debris.ts'
import type {Hunter} from './impact.ts'
import {laneMark} from './lane-mark.ts'
import {pounceMark} from './pounce-mark.ts'

export type Blow={x:number,z:number,style:Style,strong:boolean}
/** The fight around whoever plays here: `fair` says that they may be attacked now, `landed` what has just hit them. */
export const ring:{hunter?:Hunter,fair:boolean,landed?:Blow,scraps?:ReturnType<typeof debris>}={fair:false}
export const busy=new Map<T.Group,Temper>()
/** Attacks on friends, as they told them: the figure they follow and their own temper on this screen. */
export const lent=new Map<number,{temper:Temper,victim:T.Object3D}>()
type Marks={ring?:ReturnType<typeof pounceMark>,lane?:ReturnType<typeof laneMark>}
const tempers=new WeakMap<T.Object3D,Temper>(),marks=new Map<T.Group,Marks>(),spare:Marks[]=[]
const here=new T.Vector3(),you=new T.Vector3(),wide=new T.Vector3(),goo:Partial<Record<Region,number>>={lava:0xff7a2e,sky:0xd9ecff,ice:0xaee6ff,amazon:0x9bd366,deep:0x6fd0ff,desert:0xe8b35a,squirrel:0xc98a4a,moon:0xc3b2ff}
let last=-9,place:T.Object3D|undefined
export const now=()=>performance.now()/1000
export const region=()=>ring.hunter?.key.split('/')[0] as Region|undefined
export const gooColor=()=>goo[region()!]??0xffffff
/** Marks and dust belong to the scene that the hunter stands in. */
export function stand(scene:T.Object3D){if(scene===place)return;place=scene;spare.length=0;marks.clear();ring.scraps=debris(scene)}
function unmark(model:T.Group){const m=marks.get(model);if(!m)return;m.ring?.hide();m.lane?.hide();spare.push(m);marks.delete(model)}
export function calmDown(){for(const m of [...marks.keys()])unmark(m);busy.clear();lent.clear();ring.landed=undefined}
export function provoked(model:T.Object3D){const m=tempers.get(model);if(m)startle(m,now())}
const trees=(()=>{let key='',list:readonly {x:number,z:number,width:number}[]=[];return ()=>{const k=ring.hunter!.key;if(k!==key){key=k;const [id,seed]=k.split('/');list=id!=='home'&&ids.includes(id as Region)?islandTrees(id as Exclude<Region,'home'>,Number(seed)||0):[]}return list}})()
/** A run ends before trees, water and steep steps. */
const open=(y:number)=>(x:number,z:number)=>{const h=ring.hunter!.ground(x,z);return h!==null&&Math.abs(h-y)<1.6&&!trees().some(p=>Math.abs(p.x-x)<1.4&&Math.hypot(p.x-x,p.z-z)<1.1)}
function warn(model:T.Group,m:Temper,t:number,y:number){
 const r=mannerOf(m),age=t-m.at,told=m.phase==='pounce',ready=told?1:age/r.tell,fixed=told||age>=r.lock,{ground}=ring.hunter!
 let mark=marks.get(model);if(!mark)marks.set(model,mark=spare.pop()??{})
 const scene=ring.hunter!.actor.parent!
 if(m.style==='charge')(mark.lane??=laneMark(scene)).draw(m.from??here,m.aim,y,r.wide+m.girth,ready,fixed,ground)
 else(mark.ring??=pounceMark(scene)).draw(m.aim.x,y,m.aim.z,r.wide+m.girth,ready,fixed,ground)
}
/** One wild monster's own turn, added to wherever its patrol has put it. */
export function prowlModel(model:T.Group,reeling:boolean){
 const health=healthOf(model),h=ring.hunter;if(!health||!h)return
 const t=now(),n=health.nature;let own=tempers.get(model)
 if(!own)tempers.set(model,own=newTemper(t,{style:n?.style,stout:n?.stout,girth:health.reach*.55}))
 model.getWorldPosition(here);h.actor.getWorldPosition(you)
 if(!health.hp||!model.visible){busy.delete(model);unmark(model);own.phase='calm';own.at=t;own.from=own.spot=undefined;own.again=own.landed=false;return}
 const mine=own.phase==='tell'||own.phase==='pounce',loan=mine||n===undefined?undefined:lent.get(n.slot),m=loan?.temper??own
 let said:ReturnType<typeof prowl>
 if(loan){
  loan.victim.getWorldPosition(wide);said=prowl(m,t,here,{x:wide.x,z:wide.z},true,open(you.y))
  if(m.phase==='calm')lent.delete(n!.slot)
 }else{
  const room=busy.has(model)||busy.size<together&&t-last>apart
  const fair=h.armed&&ring.fair&&room&&Math.abs(here.y-you.y)<4&&!(reeling&&m.phase==='calm'&&!m.grit&&!m.stout)
  said=prowl(m,t,here,h.armed||m.phase!=='calm'?you:undefined,fair,open(you.y))
  if(said==='tell')last=t
  if(said==='bite'&&caught(m,you))ring.landed={...stands(m,here,1),style:m.style,strong:!!n?.boss}
 }
 const active=m.phase==='tell'||m.phase==='pounce'
 if(active&&!loan)busy.set(model,m);else busy.delete(model)
 if(active)warn(model,m,t,you.y);else unmark(model)
 const p=prowlPose(m,t),at=stands(m,here,p.out),ground=(x:number,z:number)=>h.ground(x,z)
 effects(model,m,t,said,at)
 if(!p.out&&!p.squash&&!p.shiver&&!p.up&&!p.tip)return
 model.parent!.getWorldScale(wide)
 const away=m.phase==='rest'&&m.style==='charge'&&p.out>.02&&p.out<.98,yaw=m.style==='slam'?Math.atan2(you.x-here.x,you.z-here.z):Math.atan2(m.aim.x-(m.from??here).x,m.aim.z-(m.from??here).z)
 const level=p.out?(ground(at.x,at.z)??0)-(ground(here.x,here.z)??ground(at.x,at.z)??0):0
 model.position.x+=(at.x-here.x+p.shiver*Math.cos(yaw))/wide.x;model.position.z+=(at.z-here.z-p.shiver*Math.sin(yaw))/wide.z
 model.position.y+=(p.up+level-(n?.flies?.95*p.low:0))/wide.y
 model.rotation.y=yaw+(away?Math.PI:0);model.rotateX(p.tip);model.scale.x*=1+p.squash*.7;model.scale.y*=1-p.squash;model.scale.z*=1+p.squash*.7
}
/** What flies through the air and what is thrown up when it comes down. */
function effects(model:T.Group,m:Temper,t:number,said:'tell'|'bite'|undefined,at:{x:number,z:number}){
 const h=ring.hunter!,age=t-m.at,floor=(x:number,z:number)=>h.ground(x,z)??you.y,s=ring.scraps!
 if(m.style==='spit'){
  const u=Math.min(1,age/manners.spit.bite)
  if(m.phase==='pounce'&&u<1){const y=here.y+.75+m.girth,end=floor(m.aim.x,m.aim.z)+.2;s.blob(model,here.x+(m.aim.x-here.x)*u,y+(end-y)*u+2.1*4*u*(1-u)*.5,here.z+(m.aim.z-here.z)*u,.27+.1*m.girth,gooColor(),t)}
  if(said==='bite')s.splash(m.aim.x,floor(m.aim.x,m.aim.z),m.aim.z,gooColor(),16,1.25,t)
  return
 }
 if(m.style==='charge'){if(said==='bite'||m.phase==='pounce'&&Math.floor(age/.07)!==Math.floor((age-1/60)/.07))s.dust(at.x,floor(at.x,at.z),at.z,said?1+m.girth:.45,t);return}
 if(said==='bite')s.dust(at.x,floor(at.x,at.z),at.z,m.style==='slam'?manners.slam.wide*.8+m.girth:.7+m.girth,t)
}
