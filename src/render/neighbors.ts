import type * as T from 'three'
import {residents} from '../world/neighbors.ts'
import {lanes,neighborWalk} from '../world/neighbor-walk.ts'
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

export function neighbors(scene:T.Scene,profile:import('./profile.ts').Profile|null=null){
 const people=residents.map((variants,i)=>{
  const lane=lanes[i]!,walk=neighborWalk(lane)
  const {id,name}=variants[0]!
  const key='kkuik.neighbor.v1.'+id
  const cache=new Map<number,ReturnType<typeof neighborModel>>()
  function model(index:number){
   const cached=cache.get(index)
   if(cached)return cached
   const spec=variants[index]!
   const rig=neighborModel(scene,spec)
   neighborProps(rig,spec.prop)
   rig.root.visible=false
   cache.set(index,rig)
   return rig
  }
  let index=profile?.state.looks[i]??savedOutfit(key,variants.length),rig=model(index)
  function change(){
   const old=rig.root
   index=(index+1)%variants.length
   rig=model(index)
   rig.root.position.copy(old.position)
   rig.root.rotation.copy(old.rotation)
   rig.root.visible=old.visible
   old.visible=false
   if(profile){profile.state.looks[i]=index;return profile.change()}
   try{localStorage.setItem(key,String(index));return true}
   catch{return false}
  }
  return {name,lane,walk,change,model:()=>rig,lines:()=>variants[index]!.lines,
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
 panel.onclose=()=>{speaker=undefined}
 function show(){
  if(panel.open)return
  heading.textContent='꾸익 섬 산책 친구들'
  const list=document.createElement('ul')
  list.className='neighborList'
  for(const person of people){
   const row=document.createElement('li'),name=document.createElement('strong'),place=document.createElement('span')
   name.textContent=person.name
   place.textContent=person.lane.place
   row.append(name,place);list.append(row)
  }
  const help=document.createElement('p')
  help.textContent='친구에게 가까이 가서 인사하기를 누르면 대화할 수 있어요.'
  panel.replaceChildren(title,list,help)
  panel.showModal()
 }
 function greet(person:typeof people[number]){
  if(panel.open)return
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
  actions.append(outfit,next)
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
   const angle=pose.yaw-root.rotation.y
   root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(turning?1-Math.exp(-dt*10):1)
   const talking=panel.open&&speaker===person&&performance.now()<talkingUntil
   rig.animate(animationTime+i*.73,pose.speed,pose.greet,talking)
   const d=Math.hypot(p.x-pose.x,p.z-pose.z)
   if(d<range){range=d;closest=person}
  }
  const person=closest
  if(person&&!panel.open)return {label:person.name+' · 인사하기',run:()=>greet(person)}
 }
 return {tick,show,open:()=>panel.open}
}
