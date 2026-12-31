import {siruModel} from './visual/siru.ts'
import {siruBeside} from './life/siru-beside.ts'
import {ground} from '../../world/travel/journey.ts'
import {neighborStationery} from './dialogue/neighbor-stationery.ts'
import {botta} from './botta/botta.ts'
import {stageNeighbors} from './life/stage-neighbors.ts'
import {nearStage} from '../../world/plaza/concert.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'
import {cottageDoor} from './home/cottage-door.ts'
import {conversation,tasteLine,type Friendship,type Treat} from '../../world/residents/dialogue/conversation.ts'
import {advanceSnack,type Snack} from '../../world/plaza/snack.ts'
import {hostSip} from './dialogue/host-sip.ts'
import * as T from 'three'
import type {Pose} from '../../world/talk/pair.ts'
import {wardrobe} from '../../world/wardrobe/wardrobe.ts'
import type {Walk} from '../hud/autowalk.ts'
import type {errands} from '../talk/errands.ts'
import {contactShade} from '../sky/daylight.ts'
import {mainRole,residents} from '../../world/residents/roster/neighbors.ts'
import {lanes,neighborWalk,greetingView,visitorMark} from '../../world/residents/life/neighbor-walk.ts';import {aside} from '../../world/residents/life/aside.ts'
import {neighborModel} from './visual/neighbor-model.ts'
import {neighborProps} from './visual/neighbor-props.ts'
import {savedOutfit} from './visual/saved-outfit.ts'
import {gathering,residentLife,returnToLife,teaBlocked,isHobby,type Hobby} from '../../world/residents/life/resident-life.ts'
import {understudies} from '../../world/residents/couple/presence.ts';import {memberWorld} from '../../world/homes/house-lots.ts';import {porches} from '../../world/residents/life/resident-journeys.ts'
import {stride} from '../../world/land/footpath.ts'
import {socialTable} from './life/resident-life.ts'
import {personalTalk} from '../travel/travel-talk-now.ts'
import {residentConnections} from './dialogue/resident-connections.ts'
import {residentGreeting,mountLivingClues,detectiveSummary,setLivingScope,residentButton as button} from './dialogue/living-controls.ts'
import {residentEventControls} from './dialogue/resident-event-controls.ts'
import {speakLine} from '../talk/talk-text.ts'
import {travelDialogue} from '../travel/travel-dialogue.ts'
import {murmurs} from './dialogue/murmur.ts'
import {residentHobby} from './life/resident-hobby.ts'
import {angler} from '../people/folk-rod.ts'
import {picnic} from './life/picnic.ts'
import {acrossTalk,everydayAct,spokenMood} from './life/everyday-act.ts'
import {picnicSpot} from '../../world/residents/life/resident-outings.ts'
import {basins} from '../../world/land/basins.ts'
import {friendDialogue,friendResidents} from '../../world/residents/roster/friend-residents.ts'
import {friendResidentModel} from './visual/friend-resident-model.ts'
import {circles} from '../../world/residents/roam/day.ts'
import {crossResidentController} from './dialogue/cross-resident.ts'
import {circleAct} from './life/circle-act.ts';import {bathing,makeRoom} from './life/bath-seats.ts';import {bathTowels,floats,inBath} from './life/bath-towels.ts'
import {newcomersHere} from './club/arrive.ts';import {validatedWorldRoster,worldResidentVisible,type WorldResidentRoster} from '../../world/residents/club/world-roster.ts'
const homePond=basins.filter(b=>b.id==='home')[1]!

export function neighbors(scene:T.Scene,profile:import('../online/profile.ts').Profile|null,
 walkTo:Walk,letter:ReturnType<typeof errands>['letter'],reset:()=>void,wearing?:(index:number)=>number,avatar?:(index:number)=>string|undefined,friendship?:Friendship,worldId?:string,actor?:()=>number){
 const friendTown=friendResidents(worldId),connections=friendTown?undefined:residentConnections(),events=friendTown?undefined:residentEventControls();const away=understudies()
 let authenticatedRoster:WorldResidentRoster|undefined;const available=(i:number)=>authenticatedRoster?worldResidentVisible(residents[i]?.[0]?.id??'',authenticatedRoster):!!friendTown||i<3||away.home(i-1)
 const visitors=botta(scene,friendTown?undefined:friendship)
 const teaGarden=socialTable(scene),big=newcomersHere(scene,reset,!friendTown,(host,person)=>cottage.enter(host,person.name,person.id,person))
 const dailyHobbies=new Map<ReturnType<typeof neighborModel>,ReturnType<typeof residentHobby>>()
 const rods=new Map<ReturnType<typeof neighborModel>,ReturnType<typeof angler>>()
 const recentHobbies=new Map<number,Hobby>()
 const socialMeals=new Map<ReturnType<typeof neighborModel>,ReturnType<typeof hostSip>>()
 const held=new Map<number,ReturnType<typeof residentLife>>()
 const returning=new Map<number,{x:number,z:number,path:{x:number,z:number}[]}>()
 // Talking to somebody on a walk holds them up; afterwards they hurry a little.
 const behind=new Map<number,number>(),towel=bathTowels()
 const siru=siruModel(scene)
 siru.root.visible=false
 let last=0
 const outfits=profile?wardrobe(profile.state.role,profile.state.looks):null
 const people=residents.map((variants,i)=>{
  const lane=lanes[i]!,walk=neighborWalk(lane)
  const {id,slot}=variants[0]!
  const friend=friendTown?.[i]
  const name=friend?.name??variants[0]!.name,bio=friend?.bio??variants[0]!.bio
  const friendTalk=friend?friendDialogue(friend):undefined
  const talk=conversation(id)
  const key='kkuik.neighbor.v1.'+id
  const cache=new Map<number,ReturnType<typeof neighborModel>>(),met=new Set<number>()
  function model(index:number){
   const cached=cache.get(index)
   if(cached)return cached
   const spec=variants[index]!
   const rig=friend?friendResidentModel(scene,friend,index):neighborModel(scene,spec)
   if(!friend)neighborProps(rig,spec.prop)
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
  return {giveWay:aside(),id,name,bio,friend,lane,porch:porches[i]!,walk,change,dress,mail:()=>friend?undefined:letter(i,name),model:()=>rig,lines:()=>{
    const own=friendTalk?.()
    if(own)return own
    // A new outfit introduces itself and a hobby in progress often comes
    // first; after that the big book and the short stories take turns.
    if(!met.has(index)||Math.random()<(recentHobbies.has(i)?.45:.2)){met.add(index);return talk(variants[index]!,recentHobbies.get(i))}
    return personalTalk('home',i,last)??talk(variants[index]!,recentHobbies.get(i))
   },
   outfit:()=>'옷 바꾸기 · '+(index+1)+'/'+variants.length}
 })
 const panel=document.createElement('dialog')
 const party=stageNeighbors(visitors,people.slice(0,3).map(person=>person.model))
 let atStage=false
 function performanceFrame(t:number,dt:number,dancing:boolean,localDancing=false){
  if(!friendTown){const near=atStage&&!panel.open&&!visitors.open();party(t,dt,dancing,near,events?.stage(actor?.()??profile?.state.role,dt,near&&localDancing))}
 }
 panel.id='neighborPanel'
 neighborStationery(panel)
 const cottage=cottageDoor(panel,wearing,avatar,friendship,()=>actor?.()??profile?.state.role)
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
 let serving:((t:number)=>Snack|undefined)|undefined,bite:Snack|undefined
 const dining=new Map<ReturnType<typeof neighborModel>,ReturnType<typeof hostSip>>()
 function clearTable(){
  for(const pose of dining.values())pose.dispose()
  dining.clear()
  serving=undefined;bite=undefined
  panel.classList.remove('havingSnack')
 }
 panel.onclose=()=>{if(!panel.open){speaker=undefined;refreshLine=undefined;clearTable()}}
 function enter(person:typeof people[number]){
  clearTable()
  reset();speaker=undefined;refreshLine=undefined;view=undefined
  cottage.enter(person.model(),person.name,person.id,person.friend)
 }
 function show(){
  if(panel.open)return
  panel.classList.remove('talking');delete panel.dataset.neighbor // Clear stale speaker identity before rebuilding the roster.
  heading.textContent=friendTown?'우리 섬의 이웃들':'꾸익섬 · 주인공과 이웃'
  const list=document.createElement('ul')
  list.className='neighborList'
  for(const person of (friendTown?people:[...people.slice(3),people[1]!,people[0]!,people[2]!]).filter(p=>available(people.indexOf(p)))){
   const row=document.createElement('li'),name=document.createElement('strong'),place=document.createElement('span')
   name.textContent=person.name
   row.dataset.neighbor=person.id
   place.textContent=(!friendTown&&mainRole(person.id)?'주인공 · ':'')+person.lane.place
   function go(arrive:()=>void){
    panel.close()
    const mark=profile?visitorMark(person.porch,profile.state.role):{x:person.porch.x,z:person.porch.z+1.95}
    walkTo(mark.x,mark.z,arrive)
   }
   const visit=button('visit','인사',()=>{
    const p=person.model().root.position
    panel.close();walkTo(p.x,p.z+1.3,()=>greet(person))
   })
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
  if(friendTown){help.textContent='산책하며 이웃 친구들의 이야기를 들어보세요.';panel.replaceChildren(title,list,help)}else panel.replaceChildren(title,list,help,...big.finder(()=>panel.close(),walkTo),meet,street)
  if(!friendTown){const book=document.createElement('p');book.textContent='탐정 수첩 · '+detectiveSummary(worldId).map(s=>s.title+' '+s.found+'/3'+(s.solved?' ✓':'')).join(' · ');panel.append(book)}
  panel.showModal()
 }
 function greet(person:typeof people[number]){
  if(panel.open||!available(people.indexOf(person)))return
  view=undefined
  panel.classList.add('talking')
  heading.textContent=person.name
  panel.dataset.neighbor=person.id
  const line=document.createElement('p'),actions=document.createElement('div')
  line.className='neighborLine'
  line.setAttribute('aria-live','polite')
  actions.className='neighborActions'
  const eventActor=actor?.()??profile?.state.role;let index=0,lines=person.lines()
  const bonus=person.friend?undefined:friendship?.(person.id,'talk')
  const greeting=person.friend?'':residentGreeting(person.id,'home',recentHobbies.get(people.indexOf(person))??'',worldId)
  if(greeting)lines=[greeting,...lines]
  const memory=!person.friend?connections?.greet(eventActor,person.id):undefined
  if(bonus||memory)lines=[...lines,...(memory?[memory]:[]),...(bonus?[bonus]:[])]
  const back=button('back','이전',()=>{if(index){index--;update();line.classList.add('spoken');talkingUntil=0}})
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
   speakLine(line,text)
   speaker=person
   lineStart=performance.now()
   lineIndex=index
   talkingUntil=lineStart+Math.min(4600,650+text.length*87)
   back.disabled=!index
   next.textContent=index+1===lines.length?'또 만나!':'다음 이야기'
  }
  update()
  function share(kind:Treat){
   if(serving)return
   let start:number|undefined,shared=false
   panel.classList.add('havingSnack')
   line.textContent=kind==='cookie'?'별 쿠키 하나씩, 같이 먹자!':'우리 같이 한 모금, 짠!'
   serving=t=>{
    start??=t
    const age=t-start
    if(!shared&&age>=1.6){
     shared=true;if(kind==='tea')events?.tea(eventActor,person.id)
     const extra=person.friend?undefined:friendship?.(person.id,kind)
     line.textContent=(person.friend?.treats[kind==='cookie'?0:1]??tasteLine(person.id,kind))+(extra?' '+extra:'')
    }
    return advanceSnack({kind,age:0},age)
   }
  }
  const mail=person.mail()
  actions.append(button('shareCookie','쿠키 먹기',()=>share('cookie')),button('shareTea','차 마시기',()=>share('tea')),outfit)
  if(mail)actions.append(button('letter',mail.text,()=>{panel.close();mail.run()}))
  const visit=button('houseVisit','집 들어가기',()=>enter(person))
  visit.style.background='#ffc9cd'
  actions.append(visit,back,next);events?.mount(actions,eventActor,person.id,recentHobbies.get(people.indexOf(person)));if(!person.friend)mountLivingClues(actions,eventActor,person.id,worldId)
  const bio=document.createElement('small')
  bio.className='neighborBio';bio.textContent=person.bio
  panel.replaceChildren(title,bio,line,actions)
  panel.showModal()
 }
 function visiting(){
  return panel.open&&speaker?people.indexOf(speaker):undefined
 }
 let groupShot=false
 const crossLife=crossResidentController(scene,reset,worldId),ear=travelDialogue(),whisper=murmurs(scene),cloth=picnic(scene,picnicSpot.x,ground('home',0,picnicSpot.x,picnicSpot.z)??0,picnicSpot.z)
 let scenePoint:{x:number,y:number,z:number}|undefined,sceneView:{x:number,z:number}|undefined
 function listen(group:{members:readonly number[],x:number,z:number,cycle:number,place?:string},p:T.Vector3){
  const [a,b]=group.members.map(i=>people[i]!.model().root.position)
  if(!a||!b)return
  const y=(a.y+b.y)/2
  scenePoint={x:group.x,y,z:group.z}
  sceneView=acrossTalk(a,b,group,p)
  const tea=events?.inviteTea(actor?.()??profile?.state.role,group.members)
  ear.start({names:people.map(q=>q.name),members:group.members,lines:connections!.listen(group.members,group.cycle,last,group.place),reset,
   actions:tea&&[{text:'효선 · 혜린과 차 마시기',stays:true,run:()=>tea()?'함께 한 모금!':undefined}]})
 }
 let previousPeer:Pose|null|undefined,peerStamp=0
 function tick(t:number,p:T.Vector3,visible:boolean,sharedSeconds?:number,peer?:Pose|null,occupiedRoles?:readonly number[]){
  setLivingScope(actor?.()??profile?.state.role,worldId);crossLife.clear()
  away.tick(occupiedRoles??[profile?.state.role??0,profile?peer?.role:1,...(seatRole(0)===2?[2,3]:[])],t)
  if(speaker&&!available(people.indexOf(speaker)))panel.close();if(ear.now()?.members.some(i=>!available(i)))ear.close()
  atStage=visible&&nearStage(p.x,p.z)
  const met=big.tick(p,visible,sharedSeconds??t,away),visitorAction=visitors.tick(p,visible,sharedSeconds??t,!!friendTown)??met
  siru.root.visible=false
  teaGarden.visible=visible
  if(!visible)recentHobbies.clear()
  for(const [rig,hobby] of dailyHobbies)if(!visible||!people.some(person=>person.model()===rig)||atStage)hobby.clear()
  for(const [rig,meal] of socialMeals)if(!visible||!people.some(person=>person.model()===rig)){meal.dispose();socialMeals.delete(rig)}
  const looks=visible?outfits?.observe(peer?.looks):undefined
  const animationTime=sharedSeconds!==undefined&&Number.isFinite(sharedSeconds)?sharedSeconds:t
  const dt=Math.max(0,t-last)
  last=t
  if(previousPeer!==peer){previousPeer=peer;peerStamp=t}
  const peerSnack=advanceSnack(peer?.snack,t-peerStamp)
  if(ear.open()&&!visible)ear.close()
  const voice=visible?ear.now():undefined,hearers:T.Vector3[]=[],talks=visible?gathering(animationTime).filter(g=>g.members.every(available)):[]
  const groupSnack=events?.groupTea(actor?.()??profile?.state.role,voice?.members,dt);bite=(panel.open&&visible?serving?.(t):undefined)??groupSnack
  if(serving&&!bite)clearTable()
  connections?.observe(talks.filter(g=>g.members.every(i=>!held.has(i)&&!returning.has(i)&&speaker!==people[i]&&peer?.visiting!==i)))
  for(const [rig,pose] of dining){
   if(!visible||!people.some((person,i)=>person.model()===rig&&
     (speaker===person&&bite||voice?.members.includes(i)&&groupSnack||peer?.visiting===i&&peerSnack))){
    pose.dispose();dining.delete(rig)
   }
  }
  let closest:typeof people[number]|undefined,range=2.85,lunching=false
  for(const [i,person] of people.entries()){
   if(looks&&person.dress(looks[i]!)&&speaker===person)refreshLine?.()
   const rig=person.model(),root=rig.root
   const turning=visible&&root.visible
   const size=authenticatedRoster?(available(i)?1:0):friendTown||i<3?1:away.size(i-1);root.visible=visible&&size>0;root.scale.setScalar(size||1)
   if(!root.visible){bathing(person.id);held.delete(i);returning.delete(i);recentHobbies.delete(i);behind.delete(i);continue}
   const facing=panel.open&&speaker===person,overheardNow=!!voice?.members.includes(i)
   const partnerHere=peer?.visiting===i
   const late=behind.get(i)??0,stopped=facing||partnerHere||overheardNow
   const known=residentLife(i,animationTime-late),room=makeRoom(known),life={...room,y:room.y??ground('home',0,room.x,room.z)??known.y},wait=life.roaming&&(stopped||held.has(i))?late+Math.min(.3,dt):Math.max(0,late-dt*.35)
   if(wait)behind.set(i,wait);else behind.delete(i)
   if((facing||partnerHere||overheardNow)&&!held.has(i)){
    returning.delete(i)
    held.set(i,{...life,x:root.position.x,y:root.position.y,z:root.position.z,yaw:root.rotation.y,speed:0})
   }
   let together=held.get(i)??life
   if(!facing&&!partnerHere&&!overheardNow){
    const previous=held.get(i)
    if(previous){
     held.delete(i)
     if(!life.roaming)returning.set(i,{x:previous.x,z:previous.z,path:returnToLife(previous,life)})
    }
    const rejoin=returning.get(i)
    if(rejoin){
     if(Math.hypot(rejoin.x-life.x,rejoin.z-life.z)<.24){returning.delete(i);together=life}
     else{
      if(!rejoin.path.length)rejoin.path=returnToLife(rejoin,life)
      const q=stride(rejoin,rejoin.path,Math.min(.1,dt)*1.85)
      const dx=q.x-rejoin.x,dz=q.z-rejoin.z
      together={...life,...q,y:ground('home',0,q.x,q.z)??life.y,kind:'walk',speed:Math.min(1,Math.hypot(dx,dz)*16),yaw:Math.atan2(dx,dz)}
      rejoin.x=q.x;rejoin.z=q.z
     }
    }
   }
   if(facing||partnerHere||overheardNow||atStage)person.giveWay.reset();else{const next=person.giveWay(together,t);together=next===together?together:{...next,y:ground('home',0,next.x,next.z)??next.y}};const pose={...together,greet:false}
   bathing(person.id,life)
   root.position.set(pose.x,life.sit&&pose.y===life.y?floats(life)??pose.y:pose.y,pose.z)
   if(facing){
    if(!view)view=greetingView(pose,p)
    groupShot=partnerHere&&Math.hypot(peer.x-p.x,peer.z-p.z)<4.6
   }
   let aim=pose.yaw
   // Stage manners: friends open up a little toward whoever is watching.
   if(overheardNow&&sceneView&&['talk','hear','wave'].includes(together.kind)){const open=Math.atan2(sceneView.x,sceneView.z)-pose.yaw;aim+=.62*Math.sign(Math.sin(open))}
   if(facing&&view)aim=groupShot?0:Math.atan2(p.x-pose.x+view.x*1.85,p.z-pose.z+view.z*1.85)
   const angle=aim-root.rotation.y
   root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(turning?1-Math.exp(-dt*10):1)
   const now=facing?performance.now():0
   const snack=(facing?bite:undefined)??(overheardNow?groupSnack:undefined)??(partnerHere?peerSnack:undefined)
   const cue=facing&&!snack?{line:lineIndex,seconds:(now-lineStart)/1000}:undefined
   const aloud=overheardNow?voice!.who===i&&voice!.speaking:undefined
   const social=!facing&&!partnerHere?together.kind:undefined
   if(!facing&&!partnerHere){
    if(isHobby(social)&&!atStage)recentHobbies.set(i,social)
    else recentHobbies.delete(i)
   }
   const hobbyAction=isHobby(social)&&!atStage?social:undefined
   if(!hobbyAction)dailyHobbies.get(rig)?.clear()
   const resting=social==='rest'||social==='nap'
   const seated=!!social&&!resting&&['tea','chat','listen','laugh'].includes(social)&&Math.hypot(pose.x-person.lane.x,pose.z-person.lane.z)>2.6
   const talking=aloud??(social==='chat'||social==='laugh'||social==='talk')
   rig.animate(animationTime+i*.73,pose.speed,!snack&&(pose.greet||facing||social==='wave'&&!overheardNow),!snack&&(facing&&now<talkingUntil||talking),overheardNow&&voice!.who===i?{line:voice!.line,seconds:voice!.seconds}:cue)
   if(hobbyAction){
    let hobby=dailyHobbies.get(rig)
    if(!hobby){hobby=residentHobby(rig);dailyHobbies.set(rig,hobby)}
    hobby.pose(hobbyAction,animationTime+i*.73)
   }
   const wet=pose.y<-.2&&!life.roaming,rod=rods.get(rig)
   if(social==='fish'&&!rod)rods.set(rig,angler(rig.root))
   rods.get(rig)?.(social==='fish'&&!overheardNow,animationTime+i,homePond.y-pose.y)
   if(social==='fish'){
    const right=rig.rightHand.parent!,left=rig.leftHand.parent!
    right.rotation.set(-1.1,0,.12);left.rotation.set(-1,0,-.15);rig.head.rotation.x+=.1
   }
   if((social==='talk'||social==='hear')&&'picnic' in together){rig.lounge(false,animationTime);lunching=true}
   if(resting)rig.lounge(social==='nap',animationTime)
   if(life.roaming&&!facing&&!partnerHere){
    if(together.sit)rig.sit()
    everydayAct(rig,social==='stretch'?undefined:social,animationTime,i,false);circleAct(rig,social,animationTime,i)
   }else{circleAct(rig,undefined,animationTime,i);everydayAct(rig,social,animationTime,i,wet)}
   towel(rig,inBath(life))
   if(overheardNow&&voice!.who===i)spokenMood(rig,voice!)
   if(overheardNow?voice!.who!==i:social==='hear'&&!life.roaming)hearers.push(new T.Vector3(pose.x,pose.y+2.1,pose.z))
   if(seated){
    rig.sit()
    rig.head.rotation.x+=social==='listen'?.13*Math.sin(t*3):social==='laugh'?.15*Math.sin(t*7):0
    if(social==='laugh')rig.body.rotation.z+=.045*Math.sin(t*5)
   }
   if(social==='tea'){
    let sip=socialMeals.get(rig)
    if(!sip){sip=hostSip(rig);socialMeals.set(rig,sip)}
    sip.pose((animationTime%4)/4,i%2?'cookie':'tea')
   }else if(socialMeals.has(rig)){socialMeals.get(rig)!.dispose();socialMeals.delete(rig)}
   if(snack&&(snack.kind==='cookie'||snack.kind==='tea')){
    let meal=dining.get(rig)
    if(!meal){meal=hostSip(rig);dining.set(rig,meal)}
    meal.pose(snack.age,snack.kind)
   }
   if(!friendTown&&!facing&&!partnerHere&&!overheardNow&&!resting&&!life.roaming)crossLife.add(person.id,pose)
   const d=Math.hypot(p.x-pose.x,p.z-pose.z)
   if(!friendTown&&person.id==='hyerin'&&d<36)siruBeside(siru,rig,{...pose,social,near:facing||pose.greet||social==='pet-talk',roaming:!!life.roaming},p,animationTime,dt)
   if(d<range){range=d;closest=person}
  }
  cloth(lunching,dt)
  whisper(animationTime,hearers.filter(h=>Math.hypot(h.x-p.x,h.z-p.z)<34))
  const cross=crossLife.tick(animationTime,p,visible&&!friendTown&&!panel.open&&!ear.open()&&!big.open()&&!visitors.open(),[...big.samples(),...visitors.samples()],circles(animationTime,id=>big.here(id)&&(!people.some(q=>q.id===id)||available(people.findIndex(q=>q.id===id)))))
  if(ear.open()||big.open()||crossLife.open())return
  if(cross)return cross
  if(visitorAction&&!panel.open)return visitorAction
  if(visible&&!panel.open){
   const doorstep=people.find(({porch},i)=>available(i)&&Math.abs(p.x-porch.x)<1.35&&p.z<porch.z-.68&&p.z>porch.z-2.92)
   if(!friendTown&&doorstep&&(seatRole(0)===2||memberWorld())&&mainRole(doorstep.id))return
   if(doorstep)return {label:doorstep.name+'의 집 들어가기',run:()=>enter(doorstep)}
  }
  const near=!friendTown&&visible&&!panel.open?talks.find(g=>Math.hypot(p.x-g.x,p.z-g.z)<4.6&&g.members.every(i=>!held.has(i)&&!returning.has(i))):undefined
  if(near)return {label:near.members.slice(0,2).map(i=>people[i]!.name).join(' · ')+' 대화 살짝 엿듣기',run:()=>listen(near,p)}
  const person=closest
  if(person&&!panel.open)return {label:person.name+' · 인사하기',run:()=>greet(person)}
 }
 function shot(){
  if(visitors.listening())return {point:visitors.point,view:visitors.view,groupShot:visitors.wide(),wide:true}
  if(big.open())return big.shot()
  if(visitors.open())return {point:visitors.point,view:visitors.view,groupShot:visitors.paired()}
  if(ear.open()&&scenePoint&&sceneView)return {point:scenePoint,view:sceneView,groupShot:false,wide:true}
  if(panel.open&&speaker&&view)return {point:speaker.model().root.position,view,groupShot}
 }
 return {cottage,tick,show,shot,visiting,runningCrew:()=>big.samples().filter(s=>s.running).map(s=>s.id),setWorldRoster(value:unknown){const next=validatedWorldRoster(value);if(!next||next.worldId!==worldId)return false;authenticatedRoster=next;big.setWorldRoster(next);return true},performance:performanceFrame,snack:()=>bite,walkers:()=>[...people.map(q=>q.model().root),...big.roots()].filter(r=>r.visible).map(r=>r.position),packet:()=>outfits?.packet(),open:()=>panel.open||crossLife.open()||ear.open()||big.open()||visitors.open(),blocked:(x:number,z:number)=>visitors.blocked(x,z)||teaBlocked(x,z)}
}
