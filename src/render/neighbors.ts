import {siruModel} from './siru.ts'
import {ground} from '../world/journey.ts'
import {neighborStationery} from './neighbor-stationery.ts'
import {botta} from './botta.ts'
import {islandStorage} from './island-storage.ts'
import {cottageVisit} from './cottage-visit.ts'
import {conversation} from '../world/conversation.ts'
import type * as T from 'three'
import type {Pose} from '../world/pair.ts'
import {wardrobe} from '../world/wardrobe.ts'
import type {Walk} from './autowalk.ts'
import type {errands} from './errands.ts'
import {contactShade} from './daylight.ts'
import {residents} from '../world/neighbors.ts'
import {lanes,neighborWalk,greetingView,visitorMark} from '../world/neighbor-walk.ts'
import {neighborModel} from './neighbor-model.ts'
import {neighborProps} from './neighbor-props.ts'

function savedOutfit(key:string,count:number){
 try{
  const n=Number(islandStorage.getItem(key))
  if(Number.isInteger(n)&&n>=0&&n<count)return n
 }catch{ /* Storage can be disabled in private windows. */ }
 return 0
}

function button(style:string,text:string,click:()=>void){
 const element=document.createElement('button')
 element.className=style
 element.type='button'
 element.textContent=text
 element.onclick=click
 return element
}

export function neighbors(scene:T.Scene,profile:import('./profile.ts').Profile|null,
 walkTo:Walk,letter:ReturnType<typeof errands>['letter'],reset:()=>void,wearing?:(index:number)=>number,avatar?:(index:number)=>string|undefined){
 const visitors=botta(scene)
 const siru=siruModel(scene)
 siru.root.visible=false
 const outfits=profile?wardrobe(profile.state.role,profile.state.looks):null
 const people=residents.map((variants,i)=>{
  const lane=lanes[i]!,walk=neighborWalk(lane)
  const {id,name,slot,bio}=variants[0]!
  const talk=conversation(id)
  const key='kkuik.neighbor.v1.'+id
  const cache=new Map<number,ReturnType<typeof neighborModel>>()
  function model(index:number){
   const cached=cache.get(index)
   if(cached)return cached
   const spec=variants[index]!
   const rig=neighborModel(scene,spec)
   neighborProps(rig,spec.prop)
   contactShade(rig.root,1.37)()
   rig.root.visible=false
   cache.set(index,rig)
   return rig
  }
  let index=profile?.state.looks[slot]??savedOutfit(key,variants.length),rig=model(index)
  function dress(next:number){
   if(next===index)return false
   const old=rig.root
   index=next
   rig=model(index)
   rig.root.position.copy(old.position)
   rig.root.rotation.copy(old.rotation)
   rig.root.visible=old.visible
   old.visible=false
   return true
  }
  function change(){
   dress((index+1)%variants.length)
   outfits?.choose(i,index)
   if(profile){profile.state.looks[slot]=index;return profile.change()}
   try{islandStorage.setItem(key,String(index));return true}
   catch{return false}
  }
  return {id,name,bio,lane,walk,change,dress,mail:()=>letter(i,name),model:()=>rig,lines:()=>talk(variants[index]!),
   outfit:()=>'옷 바꾸기 · '+(index+1)+'/'+variants.length}
 })
 const panel=document.createElement('dialog')
 panel.id='neighborPanel'
 neighborStationery(panel)
 const cottage=cottageVisit(panel,wearing,avatar)
 panel.setAttribute('aria-labelledby','neighborName')
 const title=document.createElement('div'),heading=document.createElement('h2')
 title.className='neighborTitle';heading.id='neighborName'
 title.append(heading,button('close','닫기',()=>panel.close()))
 panel.onpointerdown=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 }
 document.body.append(panel)
 let speaker:typeof people[number]|undefined,talkingUntil=0,lineStart=0,lineIndex=0
 let refreshLine:(()=>void)|undefined
 let view:ReturnType<typeof greetingView>|undefined
 panel.onclose=()=>{if(!panel.open){speaker=undefined;refreshLine=undefined}}
 function enter(person:typeof people[number]){
  reset();speaker=undefined;refreshLine=undefined;view=undefined
  cottage.enter(person.model(),person.name,person.id)
 }
 function show(){
  if(panel.open)return
  panel.classList.remove('talking')
  heading.textContent='꾸익 섬 주민'
  const list=document.createElement('ul')
  list.className='neighborList'
  for(const person of [people[1]!,people[0]!,...people.slice(2)]){
   const row=document.createElement('li'),name=document.createElement('strong'),place=document.createElement('span')
   name.textContent=person.name
   row.dataset.neighbor=person.id
   place.textContent=person.lane.place
   function go(arrive:()=>void){
    panel.close()
    const mark=profile?visitorMark(person.lane,profile.state.role):{x:person.lane.x,z:person.lane.z+1.95}
    walkTo(mark.x,mark.z,arrive)
   }
   const visit=button('visit','인사',()=>go(()=>greet(person)))
   visit.setAttribute('aria-label',person.name+'에게 인사하러 가기')
   const home=button('visitHome','집 방문',()=>go(()=>enter(person)))
   home.setAttribute('aria-label',person.name+'의 집 들어가기')
   row.append(name,place,visit,home);list.append(row)
  }
  const help=document.createElement('p')
  help.textContent=outfits?'함께 만나면 같은 옷이 보여요. 내가 고른 옷만 내 기록에 저장돼요.':'주민마다 한 시간에 한 번 새 부탁을 받을 수 있어요. 진행 상황은 퀘스트 북에 적어 둘게요.'
  const meet=button('visitBotta','보따 마을 · 먹방 골목으로 가기',()=>{
   panel.close()
   walkTo(visitors.spot.x,visitors.spot.z,visitors.meet)
  })
  const street=document.createElement('div')
  street.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px'
  for(const resident of visitors.residents){
   const visit=button('bottaNeighbor',resident.name,()=>{
    panel.close()
    walkTo(resident.spot.x,resident.spot.z,resident.meet)
   })
   visit.dataset.botta=resident.id
   visit.setAttribute('aria-label',resident.place+' · '+resident.name+' 만나기')
   visit.style.cssText='flex:1;min-width:62px;font-size:14px;background:#ffedc8;color:#64382f;padding:9px 4px'
   street.append(visit)
  }
  panel.replaceChildren(title,list,help,meet,street)
  panel.showModal()
 }
 function greet(person:typeof people[number]){
  if(panel.open)return
  view=undefined
  panel.classList.add('talking')
  heading.textContent=person.name
  panel.dataset.neighbor=person.id
  const line=document.createElement('p'),actions=document.createElement('div')
  line.className='neighborLine'
  line.setAttribute('aria-live','polite')
  actions.className='neighborActions'
  let index=0,lines=person.lines()
  const next=button('next','다음 이야기',()=>{
   if(index+1===lines.length){panel.close();return}
   index++;update()
  })
  const outfit=button('outfit',person.outfit(),()=>refresh(person.change()))
  function refresh(saved:boolean){
   index=0
   lines=person.lines()
   outfit.textContent=person.outfit()+(saved?'':' (이번 접속만)')
   update()
  }
  refreshLine=()=>refresh(true)
  function update(){
   const text=lines[index]!
   line.textContent=text
   speaker=person
   lineStart=performance.now()
   lineIndex=index
   talkingUntil=lineStart+Math.min(4600,650+text.length*87)
   next.textContent=index+1===lines.length?'또 만나!':'다음 이야기'
  }
  update()
  const mail=person.mail()
  actions.append(outfit)
  if(mail)actions.append(button('letter',mail.text,()=>{panel.close();mail.run()}))
  const visit=button('houseVisit','집 들어가기',()=>enter(person))
  visit.style.background='#ffc9cd'
  actions.append(visit,next)
  const bio=document.createElement('small')
  bio.className='neighborBio';bio.textContent=person.bio
  panel.replaceChildren(title,bio,line,actions)
  panel.showModal()
 }
 function visiting(){
  return panel.open&&speaker?people.indexOf(speaker):undefined
 }
 let last=0,groupShot=false
 function tick(t:number,p:T.Vector3,visible:boolean,sharedSeconds?:number,peer?:Pose|null){
  const visitorAction=visitors.tick(p,visible,sharedSeconds??t)
  siru.root.visible=false
  const looks=visible?outfits?.observe(peer?.looks):undefined
  const animationTime=sharedSeconds!==undefined&&Number.isFinite(sharedSeconds)?sharedSeconds:t
  const dt=Math.max(0,t-last)
  last=t
  let closest:typeof people[number]|undefined,range=2.85
  for(const [i,person] of people.entries()){
   if(looks&&person.dress(looks[i]!)&&speaker===person)refreshLine?.()
   const rig=person.model(),root=rig.root
   const turning=visible&&root.visible
   root.visible=visible
   if(!visible)continue
   const facing=panel.open&&speaker===person
   const partnerHere=peer?.visiting===i
   const pose=person.walk(t,p,sharedSeconds,facing||partnerHere)
   root.position.set(pose.x,pose.y,pose.z)
   if(facing){
    if(!view)view=greetingView(pose,p)
    groupShot=partnerHere&&Math.hypot(peer.x-p.x,peer.z-p.z)<4.6
   }
   let aim=pose.yaw
   if(facing&&view)aim=groupShot?0:Math.atan2(p.x-pose.x+view.x*1.85,p.z-pose.z+view.z*1.85)
   const angle=aim-root.rotation.y
   root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(turning?1-Math.exp(-dt*10):1)
   const now=facing?performance.now():0
   const cue=facing?{line:lineIndex,seconds:(now-lineStart)/1000}:undefined
   rig.animate(animationTime+i*.73,pose.speed,pose.greet||facing,facing&&now<talkingUntil,cue)
   const d=Math.hypot(p.x-pose.x,p.z-pose.z)
   if(person.id==='hyerin'&&d<36){
    // One companion survives both wardrobe changes and camera cuts.
    const dog=siru.root,near=facing||pose.greet
    const x=pose.x+1.192,z=pose.z+.528
    dog.visible=true
    dog.position.set(x,ground('home',0,x,z)??pose.y,z)
    const look=near?Math.atan2(p.x-x,p.z-z):pose.yaw
    const turn=look-dog.rotation.y
    dog.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*7))
    siru.tick(animationTime,pose.speed,near)
   }
   if(d<range){range=d;closest=person}
  }
  if(visitorAction&&!panel.open)return visitorAction
  if(visible&&!panel.open){
   const doorstep=people.find(({lane})=>Math.abs(p.x-lane.x)<1.35&&p.z<lane.z-.68&&p.z>lane.z-2.92)
   if(doorstep)return {label:doorstep.name+'의 집 들어가기',run:()=>enter(doorstep)}
  }
  const person=closest
  if(person&&!panel.open)return {label:person.name+' · 인사하기',run:()=>greet(person)}
 }
 function shot(){
  if(visitors.open())return {point:visitors.point,view:visitors.view,groupShot:false}
  if(panel.open&&speaker&&view)return {point:speaker.model().root.position,view,groupShot}
 }
 return {cottage,tick,show,shot,visiting,packet:()=>outfits?.packet(),open:()=>panel.open||visitors.open(),blocked:visitors.blocked}
}
