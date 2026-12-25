import {worldNames} from "./island-storage.ts"
import * as T from 'three'
import {capacity,carpoolSession,accepted,manifest} from '../world/carpool.ts'
import {samePlace,type Pose} from '../world/pair.ts'
import {vehicles,type Vehicle} from '../world/garage.ts'
import {ground} from '../world/journey.ts'
import type {Region} from '../world/terrain.ts'
import type {friend} from './friends.ts'
import {box,group,shape,batch} from './toys.ts'
import {carve} from './carvings.ts'

type Actor=ReturnType<typeof friend>
type Context={
 actors:readonly Actor[],role:()=>number,get?:((role:number)=>Pose|null),
 vehicle:(role:number)=>Vehicle|undefined,reset:()=>void,notice:(message:string)=>void,
 blocked:(x:number,z:number)=>boolean
}
const names=worldNames
const seatHeight={bike:1.098,motorbike:1.176,car:1.284,tank:1.409,dragon:2.467}
const trim={bike:0xdd7946,motorbike:0xb94941,car:0x237694,tank:0x477752,dragon:0x87539e}
const steel=0xa4c6cf,cream=0xffedca,gold=0xffb530,leather=0x7d4034
const stud=new T.CylinderGeometry(1,1,1,12)
const tube=new T.CylinderGeometry(1,1,1,8)
type Point=[number,number,number]
function strut(root:T.Group,start:Point,end:Point,r:number,c:number){
 const a=new T.Vector3(...start),b=new T.Vector3(...end)
 const mid=a.clone().lerp(b,.5)
 const rod=shape(root,tube,c,mid.x,mid.y,mid.z,r,a.distanceTo(b),r)
 rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
}
function saddle(parent:T.Group,kind:Vehicle,seat:number){
 const root=group(parent),p=group(root)
 const side=seat===0?0:seat===1?-1:1
 const x=side*1.273,z=side?-1.153:-1.568,y=seatHeight[kind]
 const narrow=capacity(kind)===2
 root.position.set(x,y,z)
 const dye=trim[kind],base=kind==='dragon'?leather:steel
 // Tiered rear rack. Outer seats are staggered forward, with diagonal braces
 // to the original chassis and a padded rail at both hand contact points.
 for(const s of [-1,1]){
  const w=s*(narrow?.171:.259)
  strut(p,[w,-.173,-.211],[w-x*.785,-.366,-z-.592],.052,base)
  strut(p,[w,-.181,.164],[w-x*.823,-.634,-z-.678],.038,base)
  strut(p,[.27*s,-.136,.236],[.269*s,.232,.34],.029,base)
  shape(p,stud,gold,s*.393,-.148,-.102,.053,.044,.053).rotation.z=Math.PI/2
  box(p,leather,s*.303,-.249,.282,.218,.052,.312)
  strut(p,[.26*s,-.135,.231],[.304*s,-.254,.269],.027,base)
 }
 strut(p,[-.365,.237,.341],[.365,.237,.341],.034,leather)
 box(p,dye,0,-.167,0,.789,.154,.681)
 box(p,0xc76a3b,0,-.059,0,.706,.105,.529)
 box(p,dye,0,.046,-.298,.754,.417,.134).rotation.x=-.124
 box(p,cream,0,.096,-.382,.511,.076,.025)
 for(const s of [-1,1])box(p,0xfc7652,s*.284,-.181,-.35,.102,.064,.029)
 if(kind==='dragon')for(const s of [-1,1])carve('wing',p,gold,s*.373,.146,-.269,.126,.213,.04).rotation.z=-s*.514
 batch(p)
 return root
}

// Keep the actor in the scene's world frame for networking, collision and
// camera tracking. Only its portrait and the seat move into saddle space.
export function passengerRig(actor:Actor){
 const {root}=actor,body=root.getObjectByName('portrait-body')!
 const frame=group(root)
 frame.name='carpool-seat';frame.visible=false
 const models=new Map<string,T.Group>()
 const previous=new T.Vector3()
 let active:T.Group|undefined,shade:T.Object3D|undefined,lit=false
 function release(){
  if(!active)return
  body.scale.copy(previous)
  if(shade)shade.visible=lit
  active.visible=frame.visible=false
  active=undefined
 }
 function sit(driver:T.Group,kind:Vehicle,slot:number,t:number){
  const key=kind+'-'+slot
  let model=models.get(key)
  if(!model){
   model=saddle(frame,kind,slot)
   models.set(key,model)
  }
  if(!active){
   previous.copy(body.scale)
   shade=root.getObjectByName('contact-shade')
   lit=shade?.visible??false
  }else if(active!==model)active.visible=false
  if(shade)shade.visible=false
  active=model
  active.visible=frame.visible=true
  root.position.copy(driver.position)
  root.quaternion.copy(driver.quaternion)
  const k=.724
  actor.landPose('car',{seat:0},t,0)
  body.scale.setScalar(k)
  body.position.multiplyScalar(k).add(model.position)
 }
 return {sit,release}
}

const style=`
#carpoolAction{background:#f7c569;color:#673721;box-shadow:0 4px #a85631}
#carpoolAction[data-mode=invite]{background:#1f7767;color:#fff9e4;box-shadow:0 4px #194c4a}
#carpoolPanel{margin:auto;width:min(348px,94vw);max-height:90dvh;padding:19px 16px;background:#fff2d5;color:#563727;border:4px solid #fffbed;border-radius:28px;box-shadow:0 5px #d29b62,0 14px 42px #30232077;text-align:center;word-break:keep-all}
#carpoolPanel::backdrop{background:#261c344c}
#carpoolPanel h2{margin:0;color:#215c53;font-size:21px;letter-spacing:-.045em}
#carpoolPanel p{font-size:14px;line-height:1.5;margin:9px 0 14px}
#carpoolPanel button{display:block;margin:9px auto 0;width:100%;font-size:15px;padding:11px;box-shadow:0 3px #d79558;color:#663316;background:#ffde91}
#carpoolPanel :is([data-invite],[data-accept]){background:#257768;color:white;box-shadow:0 3px #164e45}
#carpoolPanel [data-close]{background:none;box-shadow:none;width:auto;padding:6px 16px}
@media(max-width:530px){#carpoolAction{font-size:13px;padding:10px 12px}}
@media(max-height:365px){#carpoolPanel{padding:10px 16px}#carpoolPanel p{margin:4px 0 8px}#carpoolPanel button{margin-top:6px;padding:8px}}
`

export function carpool(ctx:Context){
 const {actors,get}=ctx
 const session=carpoolSession(!get)
 const rigs=actors.map(passengerRig)
 const trigger=document.createElement('button'),panel=document.createElement('dialog')
 trigger.id='carpoolAction';trigger.hidden=true
 panel.id='carpoolPanel';panel.setAttribute('aria-labelledby','carpoolTitle')
 const css=document.createElement('style')
 css.textContent=style
 document.head.append(css)
 document.querySelector('.fieldActions')!.append(trigger)
 document.body.append(panel)
 let region:Region='home',seed=0,me=ctx.role(),available=false,signature='',previousOffer=0
 let localRider:number|undefined
 function pose(role:number):Pose|null{
  if(role!==me&&get)return get(role)
  const root=actors[role]?.root
  if(!root?.visible)return null
  const vehicle=ctx.vehicle(role),{x,y,z}=root.position
  return {role,vehicle,x,y,z,yaw:root.rotation.y,zone:region,seed,age:0,action:'',wave:false,
   carpool:role===me?session.packet():undefined}
 }
 function release(){
  rigs.forEach(r=>r.release())
 }
 function stepOff(role:number){
  const actor=actors[role]!
  const {position,rotation}=actor.root
  for(const radius of [2.13,1.55,2.75,1.26])for(let i=0;i<12;i++){
   const a=rotation.y+(i%2?1:-1)*(Math.PI/2+Math.floor(i/2)*Math.PI/6)
   const x=position.x+radius*Math.sin(a),z=position.z+radius*Math.cos(a)
   const y=ground(region,seed,x,z)
   if(y===null||Math.abs(y-position.y)>.68||ctx.blocked(x,z))continue
   if(actors.some((actor,i)=>i!==role&&actor.root.visible&&Math.hypot(actor.root.position.x-x,actor.root.position.z-z)<1.19))continue
   position.set(x,y,z);return
  }
 }
 function close(){
  if(panel.open){panel.close();ctx.reset()}
 }
 function leave(){
  if(session.riding())stepOff(me)
  if(localRider!==undefined)stepOff(localRider)
  localRider=undefined
  session.clear();release();close()
  ctx.reset()
  ctx.notice('같이 달려서 즐거웠어! 다시 걸어가자.')
 }
 function stop(){
  close();release()
  if(localRider!==undefined)stepOff(localRider)
  localRider=undefined
  session.clear();available=false;trigger.hidden=true;signature=''
 }
 function option(label:string,tag:string,run:()=>void,value=''){
  const button=document.createElement('button')
  button.textContent=label;button.dataset[tag]=value
  button.onclick=()=>{close();run()}
  panel.append(button)
 }
 function open(){
  if(!available||panel.open)return
  const current=pose(me),packet=session.packet(),offer=session.offers()[0]
  if(!current)return
  if(session.riding()){leave();return}
  panel.replaceChildren()
  const title=document.createElement('h2'),intro=document.createElement('p')
  title.id='carpoolTitle'
  panel.append(title,intro)
  if(current.vehicle){
   const seats=manifest(current)?.seats??[]
   title.textContent=vehicles[current.vehicle].name+' 같이 타기'
   intro.textContent='운전자 포함 '+(seats.length+1)+' / '+capacity(current.vehicle)+'명'
   const invited=manifest(current)?.invite
   if(invited){
    option(names[invited.role]+' 초대 취소','withdraw',()=>session.remove(invited.role))
   }else{
    for(const p of session.candidates()){
     option(names[p.role]+(get?' 초대하기':' 같이 태우기'),'invite',()=>{
      if(!session.invite(p.role))return
      if(!get)localRider=p.role
      ctx.notice(get?names[p.role]+'에게 동승 초대를 보냈어.':names[p.role]+'도 같이 출발!')
     },String(p.role))
    }
   }
   for(const seat of seats){
    option(names[seat.role]+' 내려주기','drop',()=>{
     if(!get){leave();return}
     session.remove(seat.role)
     ctx.notice(names[seat.role]+'에게 작별 인사를 했어.')
    },String(seat.role))
   }
   if(!seats.length&&!invited&&!session.candidates().length)intro.textContent+=' · 친구 곁으로 다가가 봐.'
  }else if(offer?.vehicle){
   title.textContent='같이 탈래?'
   intro.textContent=names[offer.role]+'의 '+vehicles[offer.vehicle].name+'에 빈자리가 있어!'
   option('같이 타기','accept',()=>{session.answer(true,offer.role)})
   option('다음에 탈래','decline',()=>{session.answer(false,offer.role)})
  }else if(packet&&'driver' in packet&&packet.yes){
   title.textContent='자리를 확인하고 있어!'
   intro.textContent=names[packet.driver]+' 곁에서 잠깐 기다려 줘.'
   option('탑승 취소','withdraw',()=>session.clear())
  }else return
  option('닫기','close',()=>{})
  ctx.reset();panel.showModal()
 }
 trigger.onclick=open
 panel.onkeydown=e=>e.stopPropagation()
 panel.oncancel=e=>{e.preventDefault();close()}
 function tick(t:number,id:Region,variant:number,enabled:boolean){
  const role=ctx.role()
  const changed=region!==id||seed!==variant||role!==me
  if(changed||!enabled)stop()
  region=id;seed=variant;me=role
  if(!enabled)return
  const local=pose(me)
  if(!local){stop();return}
  available=true
  const peers=actors.map((_,i)=>i===me?null:pose(i)).filter((p):p is Pose=>!!p)
  const before=session.riding(),driving=session.driving()
  session.tick(local,peers,t)
  if(!session.driving()&&localRider!==undefined){stepOff(localRider);localRider=undefined}
  const offer=session.offers()[0],request=manifest(offer)?.invite
  const packet=session.packet()
  const waiting=packet&&'driver' in packet&&packet.yes
  const host=waiting?pose(packet.driver):null
  if(before&&!session.riding()){stepOff(me);ctx.notice('동승이 끝났어. 이제 걸어가자!')}
  if(session.riding()&&host){
   if(!before){ctx.reset();ctx.notice(names[host.role]+'와 함께 출발!')}
   const root=actors[me]!.root
   root.position.set(host.x,host.y,host.z)
   root.rotation.y=host.yaw
  }
  if(!driving&&session.driving()&&get)ctx.notice('친구가 탔어. 같이 출발하자!')
  if(request&&request.token!==previousOffer){
   previousOffer=request.token
   ctx.notice(names[offer!.role]+'의 동승 초대가 왔어!')
  }
  const key=JSON.stringify([local.vehicle,packet,offer?.role,request?.token,session.riding(),session.candidates().map(p=>p.role)])
  if(key!==signature){close();signature=key}
  trigger.hidden=!local.vehicle&&!request&&!waiting
  trigger.dataset.mode=request?'invite':'ride'
  const text=session.riding()?'내리기':request?'동승 초대 보기':waiting?'탑승 대기':session.driving()?'동승 관리':'같이 타기'
  if(trigger.textContent!==text)trigger.textContent=text
 }
 function draw(t:number){
  const used=new Set<number>()
  if(available)actors.forEach((actor,i)=>{
   const host=pose(i)
   if(!host?.vehicle||!samePlace(host,region,seed)||!actor.root.visible)return
   const vehicle=host.vehicle
   manifest(host)?.seats.forEach((seat,index)=>{
    const rider=actors[seat.role]
    if(!rider?.root.visible||used.has(seat.role)||index>=capacity(vehicle)-1)return
    if(get&&!accepted(host,pose(seat.role)))return
    rigs[seat.role]!.sit(actor.root,vehicle,index,t)
    used.add(seat.role)
   })
  })
  rigs.forEach((rig,i)=>{if(!used.has(i))rig.release()})
 }
 return {tick,draw,stop,leave,open:()=>panel.open,packet:session.packet,driving:session.driving,riding:session.riding}
}
