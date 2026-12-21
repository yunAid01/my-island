import type * as T from 'three'
import type {Walk} from './autowalk.ts'
import type {errands} from './errands.ts'
import {contactShade} from './daylight.ts'
import {residents} from '../world/neighbors.ts'
import {lanes,neighborWalk,greetingView} from '../world/neighbor-walk.ts'
import {neighborModel} from './neighbor-model.ts'
import {neighborProps} from './neighbor-props.ts'

function savedOutfit(key:string,count:number){
 try{
  const n=Number(localStorage.getItem(key))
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
 walkTo:Walk,letter:ReturnType<typeof errands>['letter']){
 const people=residents.map((variants,i)=>{
  const lane=lanes[i]!,walk=neighborWalk(lane)
  const {id,name,slot}=variants[0]!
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
  function change(){
   const old=rig.root
   index=(index+1)%variants.length
   rig=model(index)
   rig.root.position.copy(old.position)
   rig.root.rotation.copy(old.rotation)
   rig.root.visible=old.visible
   old.visible=false
   if(profile){profile.state.looks[slot]=index;return profile.change()}
   try{localStorage.setItem(key,String(index));return true}
   catch{return false}
  }
  return {name,lane,walk,change,mail:()=>letter(i,name),model:()=>rig,lines:()=>variants[index]!.lines,
   outfit:()=>'옷 바꾸기 · '+(index+1)+'/'+variants.length}
 })
 const panel=document.createElement('dialog')
 panel.id='neighborPanel'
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
 let speaker:typeof people[number]|undefined,talkingUntil=0
 let view:ReturnType<typeof greetingView>|undefined
 panel.onclose=()=>{if(!panel.open)speaker=undefined}
 function show(){
  if(panel.open)return
  panel.classList.remove('talking')
  heading.textContent='꾸익 섬 주민'
  const list=document.createElement('ul')
  list.className='neighborList'
  for(const person of people){
   const row=document.createElement('li'),name=document.createElement('strong'),place=document.createElement('span')
   name.textContent=person.name
   place.textContent=person.lane.place
   const visit=button('visit','찾아가기',()=>{
    panel.close()
    walkTo(person.lane.x,person.lane.z+1.95,()=>greet(person))
   })
   visit.setAttribute('aria-label',person.name+'의 집 찾아가기')
   row.append(name,place,visit);list.append(row)
  }
  const help=document.createElement('p')
  help.textContent='집 앞에서 만나면 옷을 바꿔 주거나 편지 심부름을 할 수 있어요.'
  panel.replaceChildren(title,list,help)
  panel.showModal()
 }
 function greet(person:typeof people[number]){
  if(panel.open)return
  view=undefined
  panel.classList.add('talking')
  heading.textContent=person.name
  const line=document.createElement('p'),actions=document.createElement('div')
  line.className='neighborLine'
  line.setAttribute('aria-live','polite')
  actions.className='neighborActions'
  let index=0
  const next=button('next','다음 이야기',()=>{
   if(index+1===person.lines().length){panel.close();return}
   index++;update()
  })
  const outfit=button('outfit',person.outfit(),()=>{
   const saved=person.change()
   index=0
   outfit.textContent=person.outfit()+(saved?'':' (이번 접속만)')
   update()
  })
  function update(){
   const text=person.lines()[index]!
   line.textContent=text
   speaker=person
   talkingUntil=performance.now()+Math.min(4600,650+text.length*87)
   next.textContent=index+1===person.lines().length?'또 만나!':'다음 이야기'
  }
  update()
  const mail=person.mail()
  actions.append(outfit)
  if(mail)actions.append(button('letter',mail.text,()=>{panel.close();mail.run()}))
  actions.append(next)
  panel.replaceChildren(title,line,actions)
  panel.showModal()
 }
 let last=0
 function tick(t:number,p:T.Vector3,visible:boolean,sharedSeconds?:number){
  const animationTime=sharedSeconds!==undefined&&Number.isFinite(sharedSeconds)?sharedSeconds:t
  const dt=Math.max(0,t-last)
  last=t
  let closest:typeof people[number]|undefined,range=2.85
  for(const [i,person] of people.entries()){
   const rig=person.model(),root=rig.root
   const turning=visible&&root.visible
   root.visible=visible
   if(!visible)continue
   const pose=person.walk(t,p,sharedSeconds)
   root.position.set(pose.x,pose.y,pose.z)
   const facing=panel.open&&speaker===person
   if(facing&&!view)view=greetingView(pose,p)
   const aim=facing&&view?Math.atan2(p.x-pose.x+view.x*1.85,p.z-pose.z+view.z*1.85):pose.yaw
   const angle=aim-root.rotation.y
   root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(turning?1-Math.exp(-dt*10):1)
   const talking=facing&&performance.now()<talkingUntil
   rig.animate(animationTime+i*.73,pose.speed,pose.greet||facing,talking)
   const d=Math.hypot(p.x-pose.x,p.z-pose.z)
   if(d<range){range=d;closest=person}
  }
  const person=closest
  if(person&&!panel.open)return {label:person.name+' · 인사하기',run:()=>greet(person)}
 }
 function shot(){
  if(panel.open&&speaker&&view)return {point:speaker.model().root.position,view}
 }
 return {tick,show,shot,open:()=>panel.open}
}
