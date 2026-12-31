import * as T from 'three'
import {wrapHeading} from '../../world/land/stride.ts'
import {furnishings,type RoomPiece} from '../../world/furniture/furniture.ts'
import {animateAppliance} from '../homes/appliances.ts'
import {carve} from '../parts/carvings.ts'
import {themeStart} from '../../world/homes/theme-furniture.ts'
import {themeUses} from '../homes/theme-furniture.ts'
import {group,oval} from '../pets/toys.ts'
import type {restPose} from '../people/rest-pose.ts'
import {roomSound} from './room-sound.ts'

type Rest=ReturnType<typeof restPose>
type Extras={
 extraLabel(index:number,on:boolean):string
 useExtra(index:number,on:boolean):void
 extraPlay(model:T.Group,index:number,on:boolean,t:number,dt:number):void
}
const themed=(index:number)=>themeUses[index-themeStart]
function sit(p:RoomPiece,actor:T.Group,desk:number){
 const {index}=p,body=actor.getObjectByName('portrait-body')!
 const shade=actor.getObjectByName('contact-shade')
 const arms=body.children.filter(o=>Math.abs(o.position.x)===.377)
 const legs=body.children.filter(o=>o.children.some(k=>k.name==='stride-boot'))
 const origin=actor.position.clone(),yaw=actor.rotation.y
 const place=themed(index)?.seat
 const angle=p.turn*Math.PI/2,bench=index===6||index===7||!!place?.back
 const forward=place?place.forward:bench?.984:index===0?.37:index===9?.21:.18
 const y=place?place.y-(place.pose==='run'?0:.31):(index===0?.73:index===3?.88:index===9?.64:.665)-.31
 const target=new T.Vector3(p.x+forward*Math.sin(angle),y,p.z+forward*Math.cos(angle))
 return {index,desk,actor,body,arms,legs,origin,yaw,shade,shaded:shade?.visible??false,
  mode:place?.pose,target,spin:wrapHeading(angle+(bench?Math.PI:0)-yaw),phase:0,time:0,rising:false}
}

function effect(parent:T.Group,index:number){
 const root=group(parent)
 if(index===2){
  const light=new T.PointLight(0xffce76,4.2,6.4)
  light.position.set(0,1.43,.61)
  light.name='bunny-light'
  root.add(light)
 }else{
  for(let i=0;i<5;i++){
   const p=group(root)
   if(index===4)oval(p,0xffd363,0,0,0,.037)
   else if(index===1)carve('roseHeart',p,i%2?0xff8d8f:0xffb224,0,0,0,.098,.092,.039)
   else carve('spark',p,i%2?0xffcb67:0xa1e8de,0,0,0,.12,.14,.035)
  }
 }
 return root
}

export function indoorPlay(notice:(text:string)=>void,extras?:Extras,evening:()=>boolean=()=>false){
 let seat:(ReturnType<typeof sit>&{key:number})|undefined,beat=-1,time=0,clock=0
 const switches=new Set<number>(),until=new Map<number,number>(),effects=new WeakMap<T.Group,T.Group>()
 const tune=[392,494,587,659,784,659,587,494,440,523,659,587,523,440,392,330]
 // Lamps come on by themselves after dark; the switch then turns them off.
 const lit=(index:number,key:number)=>switches.has(key)!==((index===2||index===27)&&evening())
 function label(index:number,desk:number,key=index){
  const on=lit(index,key)
  const use=themed(index)
  if(use)return on&&use.off?use.off:use.label
  if(index>=10)return extras?.extraLabel(index,on)??furnishings[index]!.name
  return ['소파에 앉기','화분에 물 주기',on?'조명 끄기':'조명 켜기','스툴에 앉기','물고기 밥 주기',
   on?'음악 멈추기':'축음기 돌리기',desk===1?'컴퓨터 사용하기':desk===2?'꽃향기 맡기':'편지 쓰기',
   '피아노 연주하기','침대에 눕기','의자에 앉기'][index]!
 }
 function toggle(index:number){
  if(switches.has(index))switches.delete(index)
  else switches.add(index)
  return switches.has(index)
 }
 function use(piece:RoomPiece,actor:T.Group,desk:number,key=piece.index){
  const {index}=piece
  if(seat)return
  roomSound([440,659])
  const own=themed(index)
  if([0,3,6,7,9].includes(index)||own?.seat){
   seat={...sit(piece,actor,desk),key}
   if(index===6&&desk===1)switches.add(key)
   if(own){switches.add(key);notice(own.say)}
   else if(index===6)notice(['친구에게 오늘의 이야기를 써 볼까?','컴퓨터가 켜졌어.','꽃향기가 솔솔 나네.'][desk]!)
   else if(index===7)notice('오늘의 연주곡은 별빛 산책이야.')
   else notice('앉아서 다리를 쭉 뻗으니 편안해.')
   return
  }
  if(own){toggle(key);notice(lit(index,key)?own.say:'이만하면 충분해.')}
  else if(index===1||index===4){
   until.set(key,time+3.4)
   notice(index===1?'잎사귀가 물을 마시고 반짝여!':'물고기들이 밥 먹으러 모여들어.')
  }else if(index===2){toggle(key);notice(lit(index,key)?'달토끼가 환하게 빛나.':'달토끼도 잘 시간이야.')}
  else if(index===5)notice(toggle(key)?'단풍잎처럼 사뿐한 선율이 흘러나와.':'바늘을 들어 올렸어.')
  else if(index>=10)extras?.useExtra(index,toggle(key))
 }
 function finish(){
  if(!seat)return
  const {actor,yaw,origin,shade,shaded}=seat
  if(themed(seat.index))switches.delete(seat.key)
  actor.position.copy(origin)
  actor.rotation.y=yaw
  if(shade)shade.visible=shaded
  seat=undefined
 }
 function update(dt:number,moving:boolean){
  if(!seat)return
  const s=seat
  if(moving)s.rising=true
  s.phase=T.MathUtils.clamp(s.phase+(s.rising?-1:1)*dt/.52,0,1)
  if(s.rising&&!s.phase){finish();return}
  const u=T.MathUtils.smoothstep(s.phase,0,1)
  s.actor.position.lerpVectors(s.origin,s.target,u)
  s.actor.position.y+=.297*Math.sin(u*Math.PI)
  s.actor.rotation.y=s.yaw+s.spin*u
  s.time+=dt
  if(s.shade)s.shade.visible=false
 }
 function pose(){
  if(!seat)return
  const {phase,index,body,arms,legs,time,desk,mode}=seat,f=T.MathUtils.smoothstep(phase,.14,1)
  if(mode==='run'){
   // Knees and elbows swing against each other, with a small lift per stride.
   const beat=time*9.4
   body.rotation.x=.12*f;body.position.y+=.05*f*Math.abs(Math.sin(beat))
   legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(beat+i*Math.PI)*.82*f})
   arms.forEach((arm,i)=>arm.rotation.set((-.75+Math.sin(beat+(1-i)*Math.PI)*.62)*f,0,(i?1:-1)*.16))
   return
  }
  if(mode==='lift'||mode==='soak'){
   const press=.5-.5*Math.cos(clock*2.1)
   body.rotation.x=(mode==='soak'?-.22:-.05)*f
   for(const leg of legs){leg.rotation.x=(mode==='soak'?-1.5:-1.12)*f;const boot=leg.getObjectByName('stride-boot');if(boot)boot.rotation.x=(mode==='soak'?.2:.95)*f}
   arms.forEach((arm,i)=>arm.rotation.set((mode==='lift'?-1.12-.95*press:-.35)*f,0,(i?1:-1)*(mode==='lift'?-.12:.62)*f))
   return
  }
  const typing=index===7||index===6&&(desk===0||desk===1&&switches.has(seat.key))
  // Still on the way up: legs fold once the hop is over the seat. The seat
  // heights above already hold the thighs clear of the cushion.
  if(f>.35)(seat.actor.userData.rest as Rest)(time,typing?'keys':'lap',0,0)
 }
 function draw(models:Map<number,T.Group>,t:number,dt:number,desk:number,customBed:boolean|number=false){
  time=clock=t
  for(const [key,model] of models){
   const i=key%furnishings.length
   if(!model.visible)continue
   const on=i===8?(typeof customBed==='number'?customBed===key:customBed):i===9?seat?.key===key&&seat.phase>.6:i===7?seat?.key===key:
    i===1||i===4?(until.get(key)??0)>t:lit(i,key)
   if(i>=8){
    if(extras&&!themed(i))extras.extraPlay(model,i,on,t,dt)
    else animateAppliance(model,i,on,t,dt)
    continue
   }
   if(i===6){
    const screen=model.getObjectByName('desk-display')
    if(screen)screen.visible=desk===1&&on
   }
   if(i===1||i===2||i===4||i===5||i===7){
    let fx=effects.get(model)
    if(!on){if(fx)fx.visible=false;continue}
    if(!fx){fx=effect(model,i);effects.set(model,fx)}
    fx.visible=true
    if(i!==2)fx.children.forEach((p,j)=>{
     const a=(t*.64+j*.2)%1
     p.scale.setScalar(Math.sin(Math.PI*a))
     p.position.set(.44*Math.sin(j*4+t*2),i===4?1.91-.88*a:1.8+.89*a,i===4?.523:.32)
     p.rotation.z=Math.sin(j+t*3)*.28
    })
    if(i===5||i===7){
     const step=Math.floor(t/.32)
     if(step!==beat){roomSound([tune[step%tune.length]!]);beat=step}
    }
   }
  }
 }
 function secondLabel(){
  if(seat?.index===6&&seat.desk===1)return switches.has(seat.key)?'컴퓨터 끄기':'컴퓨터 켜기'
 }
 function secondary(){
  if(!secondLabel())return
  roomSound(toggle(seat!.key)?[494,659,988]:[659,494])
 }
 function clear(){finish();switches.clear();until.clear()}
 return {label,use,draw,pose,update,finish,clear,secondLabel,secondary,
  setExtras(next:Extras){extras=next},seated:()=>!!seat,rise:()=>{if(seat)seat.rising=true},active:()=>seat?.index}
}
