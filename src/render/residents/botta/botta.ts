import * as T from 'three'
import {group,box,oval} from '../../toys.ts'
import {bottaBlocked,bottaCenter,bottaHomes,bottaSpot,hostOpening,nearBotta} from '../../../world/residents/botta/botta-village.ts'
import {bottaLife,bottaMeetings} from '../../../world/residents/botta/botta-day.ts'
import type {Friendship} from '../../../world/residents/dialogue/conversation.ts'
import {bottaTopics,groupTalk,personalTalk} from '../dialogue/talk-now.ts'
import {eavesdrop} from '../dialogue/eavesdrop.ts'
import {bottaVillage} from './botta-village.ts'
import {bottaAct,perform,type Played} from './botta-acts.ts'
import {visitCard,type Host} from './botta-card.ts'
import {cast,portraits} from './botta-faces.ts'
import {bake,cook} from './botta-figure.ts'
import {bubbles,stick} from './botta-props.ts'

// Keep each portrait and costume identical to the village originals. On the
// promenade the legs pivot independently; no shop or dialog is instantiated.
export function walkingHosts(scene:T.Scene){
 const faces=portraits(),smile=portraits(true)
 return cast.map(({name},i)=>{
  const root=group(scene),body=group(root),legs:T.Group[]=[],props=new T.Group()
  root.name='stroll-'+name
  const portrait=cook(body,props,i,faces,legs)
  bake(body,props)
  return {root,body,legs,emote:(on:boolean)=>{portrait.material=on?smile:faces}}
 })
}

export function botta(scene:T.Scene,friendship?:Friendship){
 const set=group(scene),point=new T.Vector3(),view={x:-.804,z:.595}
 set.name='botta';set.visible=false
 const buildings=bottaVillage(scene)
 buildings.visible=false
 let card:ReturnType<typeof visitCard>|undefined
 let current=0,time=0,reaction=-1,travel=0,wide=false
 const ear=eavesdrop(),heard=new Map<string,number>(),names=bottaHomes.map(h=>h.name)
 const visiting=()=>card?.open()??false,open=()=>visiting()||ear.open()
 const paired=()=>visiting()&&!!card!.page().pair
 // What a mouth full of words does with the hands, line after line.
 const talking:readonly (readonly Played[])[]=[['chat','call','taste'],['chat','stretch','taste'],['chat','game','taste'],['chat','lab','pose']]
 let actors:ReturnType<typeof populate>|undefined
 function populate(){
  const face=portraits(),smile=portraits(true)
  return bottaHomes.map((h,i)=>{
   const actor=group(set,h.x,0,h.counter),props=new T.Group()
   const portrait=cook(actor,props,i,face)
   const bones=bake(actor,props,i)
   function dance(t:number,traveling:boolean,kick:number,accent:number){
    portrait.material=accent>.3?smile:face
    // On stage the day's gesture and its props stay behind.
    actor.scale.set(1,1,1);if(host.camera)host.camera.visible=false;host.soap?.(t,0)
    perform(bones,h.id,t,traveling,accent)
    if(!traveling){
     bones[1]!.rotation.x=kick
     bones[2]!.rotation.x=-kick
    }
   }
   const host={actor,bones,portrait,face,smile,visits:0,dance,hammer:undefined as T.Group|undefined,camera:undefined as T.Group|undefined,soap:undefined as ReturnType<typeof bubbles>|undefined,act:bottaAct(i)}
   return host
  })
 }
 function band(){
  actors??=populate()
  set.visible=true
  return actors
 }
 function meet(i:number){
  if(!set.visible||open()||!actors)return
  const h=bottaHomes[i]!,host=actors[i]!
  current=i;view.z=.595
  point.copy(host.actor.position)
  reaction=time
  const own=(who:Host)=>bottaHomes.indexOf(who)
  card??=visitCard(who=>({lines:personalTalk('botta',own(who),time)??[hostOpening(own(who),host.visits++)],topics:bottaTopics(own(who),who.choices)}),()=>{reaction=time})
  const bonus=friendship?.(h.id,'talk'),first=host.visits++===0?[hostOpening(i,0)]:personalTalk('botta',i,time)??[hostOpening(i,host.visits)]
  card.show(h,bonus?[...first,bonus]:first,bottaTopics(i,h.choices))
 }
 function listen(g:ReturnType<typeof bottaMeetings>[number],p:T.Vector3){
  if(open())return
  point.set(g.x,0,g.z);wide=g.members.length>2
  view.x=p.x<g.x?-.28:.28;view.z=.96
  heard.set(g.members.join(),g.cycle)
  ear.start({names,members:g.members,lines:groupTalk('botta',g.members,g.cycle,time,g.scene),reset(){}})
 }
 const residents=bottaHomes.map((h,i)=>({...h,meet:()=>meet(i)}))
 const first=residents[0]!
 point.set(first.x,0,first.counter)
 const actions=residents.map((person,i)=>({
  label:i?'보따 · '+person.name+' 인사하기':'유튜버 보따 · 인사하기',run:person.meet
 }))
 function tick(p:T.Vector3,visible:boolean,t=performance.now()/1000,suppressResidents=false){
  const elapsedTime=Math.max(0,t-time),dt=T.MathUtils.clamp(elapsedTime,0,.35)
  time=t
  if(!open())travel+=elapsedTime
  const d=Math.hypot(p.x-bottaCenter.x,p.z-bottaCenter.z)
  buildings.visible=visible&&d<65
  set.visible=visible&&!suppressResidents&&d<35
  if(!set.visible){if(visiting())card!.close();ear.close();return}
  actors??=populate()
  let near=nearBotta(p.x,p.z),range=2.34
  const from=bottaHomes[current]!,elapsed=Math.max(0,time-reaction)
  const meetings=bottaMeetings(travel),page=visiting()?card!.page():undefined,voice=ear.now()
  if(page){
   point.copy(actors[current]!.actor.position);point.y=0
   if(page.pair)point.lerp(actors[current^1]!.actor.position,.5).setY(0)
  }
  for(const [i,host] of actors.entries()){
   const {actor,portrait,face,smile,bones}=host
   const h=bottaHomes[i]!
   const path=bottaLife(i,travel)
   actor.position.set(path.x,0,path.z)
   const dist=Math.hypot(p.x-path.x,p.z-path.z)
   if(dist<range){range=dist;near=h}
   const pair=!!page?.pair&&(h.id===from.id||h.id===from.partner)
   const speaking=page?h.id===page.host.id:voice?.who===i
   const pulse=Math.sin(time*(2.06+.157*i)+i*1.76)
   const age=voice?voice.seconds:elapsed
   // At a talk the voice leads; otherwise the day decides what they are up to.
   let act:Played|undefined
   if(page)act=speaking?card!.speaking()?talking[i]![card!.turn()%3]!:undefined:pair?'listen':undefined
   else if(voice)act=!voice.members.includes(i)?undefined:speaking?voice.mood==='laugh'?'laugh':voice.mood==='shine'?'call':voice.mood==='gloom'?'listen':voice.speaking?voice.line%4===2?talking[i]![1+voice.line%2]!:'chat':undefined:voice.mood==='laugh'?'laugh':'listen'
   else if(path.kind!=='stall'&&path.kind!=='walk'&&path.kind!=='chase'&&path.kind!=='bonk')act=path.kind
   const playful=!open()&&(act!==undefined||path.kind==='bonk')
   const accent=speaking?Math.max(0,Math.sin(Math.PI*Math.min(1,age/2.4))):playful?path.kind==='nap'||path.kind==='listen'?.1:.72:0
   const walking=path.moving&&!open()
   const gaze=pair?(i%2?-.63:.63):page?(speaking||dist<1.87?Math.atan2(p.x-path.x,p.z-path.z):path.yaw):voice||dist>=1.87||meetings.some(g=>g.members.includes(i))?path.yaw+.103*pulse:Math.atan2(p.x-path.x,p.z-path.z)
   const turn=gaze-actor.rotation.y
   actor.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*8))
   actor.rotation.z=.019*pulse+accent*(i===3?.125*Math.sin(time*7):i===1?.098:-.052)
   actor.rotation.x=i===1?.134*accent:i===2?.029*Math.sin(13*time)*accent:0
   actor.position.y=.009*pulse+(walking?.052*Math.abs(Math.cos(time*8.6)):0)+accent*(i===3?.165:.043)
   portrait.material=accent>.2?smile:face
   perform(bones,h.id,time,walking,accent)
   if(playful&&path.kind==='bonk'){
    if(!host.hammer){
     const hammer=group(actor,.53,1.13,.38)
     box(hammer,0x8f6b43,0,.17,0,.095,.48,.095)
     box(hammer,0xffb636,0,.43,0,.43,.21,.26)
     for(const x of [-.22,.22])oval(hammer,0xed6c76,x,.43,0,.11,.13,.14)
     host.hammer=hammer
    }
    host.hammer.visible=true;host.hammer.rotation.z=-.8+.65*Math.sin(time*5)
    bones[4]!.rotation.x=-.7+.5*Math.sin(time*5)
   }else if(host.hammer)host.hammer.visible=false
   host.act.play(act,time,host)
   // Nobody grins through a surprise or a nap.
   if(act==='surprised'||act==='listen')portrait.material=face
   else if(act==='nap')portrait.material=smile
   const filming=host.act.gain('film'),selfie=i===3?host.act.gain('selfie'):0
   if(i!==2&&(filming>.02||selfie>.02)){
    host.camera??=stick(bones[i===1?4:3]!)
    if(i===3)host.camera.position.set(-.141,.275,.196)
    host.camera.visible=true;host.camera.scale.setScalar(Math.max(filming,selfie))
    host.camera.rotation.x=.75*selfie
   }else if(host.camera)host.camera.visible=false
   if(i===3){const lab=host.act.gain('lab');if(lab>.05)host.soap??=bubbles(actor);host.soap?.(time,lab)}
  }
  if(open())return
  const meeting=meetings.find(g=>heard.get(g.members.join())!==g.cycle&&Math.hypot(p.x-g.x,p.z-g.z)<(g.members.length>2?4.2:3.2))
  if(meeting)return {label:meeting.members.slice(0,2).map(i=>names[i]).join(' · ')+(meeting.members.length>2?' 외 둘':'')+' 대화 살짝 엿듣기',run:()=>listen(meeting,p)}
  if(!near)return
  const side=p.x<near.x?-1:1
  view.x=-side*.804;view.z=.595
  return actions[bottaHomes.indexOf(near)]
 }
 return {spot:bottaSpot,point,view,residents,open,paired,wide:()=>ear.open()&&wide,listening:ear.open,tick,band,meet:first.meet,blocked:bottaBlocked}
}
