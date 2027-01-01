import {petStride} from '../../world/pets/pet-looks.ts'
import * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import type {Owner} from '../../world/pet-commands/acts.ts'
import {biteAct,biteOver,build,flight,hitTime,petsDone,shots,snowOn,type Bite,type Shot} from '../../world/pet-commands/bite.ts'
import {hammerSound} from '../hammer-play/sound.ts'
import {snowed} from './snowed.ts'
import {crumbs,snowball,snowman} from './snow-form.ts'
import type {Chasing,commandStage} from './stage.ts'

type Body={root:T.Object3D}
const from=new T.Vector3(),to=new T.Vector3()
/** One owner's pets throwing snow at a friend: who acts, the snow in the air and the friend under it. */
export function snowFight(scene:T.Object3D,stage:ReturnType<typeof commandStage>,role:number){
 let bite:Bite|undefined,start=0,list:Shot[]=[],crew:number[]=[],landed=0,now=0
 let man:ReturnType<typeof snowman>|undefined,balls:T.Mesh[]=[],bits:ReturnType<typeof crumbs>|undefined
 const cover=snowed(),sound=hammerSound(),left=new Map<Shot,T.Vector3>()
 function stop(){
  if(!bite)return
  bite=undefined;left.clear();cover.clear()
  if(man)man.all.visible=false
  for(const b of balls)b.visible=false
  if(bits)bits.mesh.visible=false
 }
 function begin(next:Bite,places:readonly number[],at:number){
  stop()
  bite=next;start=at;landed=0;crew=[next.first,...places.filter(p=>p!==next.first)];list=shots(next,crew)
  if(next.trick==='snowman'){if(!man){man=snowman();scene.add(man.all)}}
  while(next.trick==='volley'&&balls.length<list.length){const b=snowball();balls.push(b);scene.add(b)}
  if(!bits){bits=crumbs();scene.add(bits.mesh)}
 }
 const throwing=()=>!!bite&&now-start<petsDone(bite,list)
 const acts=(owner:Owner,target:Body|undefined,t:number,floor:Floor):Chasing|undefined=>{
  now=t
  const b=bite
  if(!b||!target||!throwing())return
  return {key:b,act:(place,pos)=>biteAct(b,list,place,Math.max(0,crew.indexOf(place)),pos,owner,target.root.position,t-start,floor)}
 }
 /** Overhead while held; on the way it always finds the friend, wherever they walk. */
 function fly(thing:T.Object3D,shot:Shot,age:number,target:T.Vector3,lift:number){
  const v=(age-shot.at)/flight[bite!.trick]
  let hand=left.get(shot)
  if(v<=0||!hand){
   const pos=stage.where(role*petStride+shot.place)
   if(!pos){thing.visible=false;return}
   hand=(hand??new T.Vector3()).set(pos.x,pos.y+lift+(v>-.1?.2:0),pos.z);left.set(shot,hand)
  }
  const u=Math.max(0,Math.min(1,v))
  to.set(target.x,target.y+(shot.big?1.15:1.35),target.z)
  thing.position.lerpVectors(hand,to,u)
  thing.position.y+=(shot.big?1.3:.75)*4*u*(1-u)
  thing.visible=true
 }
 function draw(target:Body|undefined,t:number,floor:Floor,far:number){
  now=t
  if(!bite)return
  const age=t-start
  if(!target?.root.visible||age>biteOver(bite,list)||age<0){stop();return}
  const p=target.root.position,origin=stage.where(role*petStride+bite.first)
  if(origin&&Math.hypot(origin.x-p.x,origin.z-p.z)>16){stop();return}
  list.forEach((shot,i)=>{
   const thing=shot.big?man!.all:balls[i]!,hit=hitTime(bite!.trick,shot)
   thing.visible=false
   if(age>=hit)return
   if(!shot.big){
    if(age>shot.at-.4){fly(thing,shot,age,p,1.32);thing.scale.setScalar(Math.min(1,(age-shot.at+.4)*6));thing.rotation.set(age*9,age*4,0)}
    return
   }
   const pos=stage.where(role*petStride+shot.place)
   if(!pos||age<build.roll)return
   const yaw=Math.atan2(p.x-pos.x,p.z-pos.z),raise=T.MathUtils.smoothstep(age,build.lift,build.lift+.35)
   man!.grow((age-build.roll)/(build.lift-build.roll-.15))
   thing.rotation.set(0,yaw,age<build.lift?.06*Math.sin(age*13):.07*Math.sin(age*30)*(1-raise*.4))
   fly(thing,shot,age,p,1.2)
   if(raise<1)thing.position.lerp(from.set(pos.x+.85*Math.sin(yaw),floor(pos.x+.85*Math.sin(yaw),pos.z+.85*Math.cos(yaw))??pos.y,pos.z+.85*Math.cos(yaw)),1-raise)
   // Tips over in the air, face first.
   thing.rotation.x=T.MathUtils.smoothstep(age,shot.at,hit)*1.9
  })
  const hits=list.filter(s=>age>=hitTime(bite!.trick,s)).length,ground=floor(p.x,p.z)??p.y
  if(hits>landed){
   landed=hits
   bits!.burst(to.set(p.x,p.y+(bite.trick==='snowman'?1.25:1.4),p.z),ground,t,bite.trick==='snowman'?1.6:.8)
   sound.tap(t,far)
  }
  const state=snowOn(bite,list,age),me=origin??p
  cover.draw(target.root,state,Math.atan2(p.x-me.x,p.z-me.z),bite.trick==='snowman',t)
  if(state.shake>.5&&landed===list.length){landed++;bits!.burst(to.set(p.x,p.y+1.9,p.z),ground,t,1)}
  bits!.draw(t)
 }
 return {begin,acts,draw,stop,target:()=>bite?.target,busy:()=>!!bite,throwing}
}
