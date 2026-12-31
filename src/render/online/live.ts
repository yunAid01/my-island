import {budgetedPose,legacyPose,onFoot,poseStartsAction} from '../../world/pose-budget.ts';import {walkForecast} from '../../world/social/walk-forecast.ts'
import {historyLimit,readChat,type Chat} from '../../world/talk/chat.ts'
import {retryChats,acknowledgeChat,type Pending} from './live-retry.ts';import {farmLanes} from '../social/farm-hint-lane.ts'
import {isRole,publicPose,readPose,type Pose} from '../../world/talk/pair.ts';import {hairMail} from '../../world/mail/hair-mail.ts';import {deckMail} from '../../world/mail/deck-mail.ts'
import {worldLease,type WorldConnection} from './live-lease.ts';import {houseMail} from '../social/house-mail.ts'
const url='wss://ohluxikhsosbldkoneft.supabase.co/realtime/v1/websocket?apikey=sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC&vsn=1.0.0'

type Revision=()=>number|null
type Peer={pose:Pose,session:string,revision:number,serial:number,received:number}
const roles=[0,1,2,3,4]
const timeout=8500,longestLetter=16384 // a well furnished yard is more than four thousand signs

export function connect(role:number,channel:string,revision:Revision=()=>0,privateChannel?:string,neighbors?:string,world?:WorldConnection,budget=false,tank?:()=>string[]|undefined,farm?:()=>number|undefined){
 if(!isRole(role))throw Error('Unknown player role')
 // Save-dependent scenery stays inside each distinct two-seat group.
 const pairChannel=world?undefined:role<2?privateChannel:neighbors
 const pair=pairChannel&&pairChannel!==channel?room(role,pairChannel,revision,true,undefined,budget,false):null
 const lobby=room(role,channel,pair?()=>revision()===null?null:0:revision,false,world,budget,!!pair,farm)
 const get=(i:number)=>pair&&i===(role^1)?pair.get(i):lobby.get(i)
 return {
  get,partner:()=>get(role^1),
  others:()=>roles.map(get).filter((p):p is Pose=>!!p),
  farmHints:lobby.farmHints,bedsHint:lobby.bedsHint,listen:lobby.listen,visit:lobby.visit,visits:lobby.visits,chat:lobby.chat,ready:lobby.ready,
  update(p:Pose){
   if(p.role!==role)return
   const pose=tank?{...p,homeTank:tank()}:p
   pair?.update(pose);lobby.update(publicPose(pose),pose)
  },
  stop(){pair?.stop();lobby.stop()}
 }
}

function room(role:number,channel:string,revision:Revision,privateRoom:boolean,world?:WorldConnection,budget=false,secondary=false,farm?:()=>number|undefined){
 const callers:((from:number,mail:unknown)=>void)[]=[];let receive:((msg:Chat)=>void)|undefined
 let receipt:(id:string)=>void=()=>{}
 const retries=new Map<string,Pending>()
 const accepted=new Set<string>()
 const peers=new Map<number,Peer>(),retired=new Map<string,number>(),mail=hairMail(role>1&&!privateRoom&&!world?.open),decks=deckMail(role>1&&!privateRoom),house=world?.open?houseMail(role):undefined
 const locked=!!world&&!world.open,pilot=world?.open?'four':!!world
 const topic=locked?'realtime:'+channel:'realtime:walk-'+channel
 let auth=world?.realtimeToken??''
 let session='',serial=0
 let socket:WebSocket,ready=false,seq=1,attempt=0,closed=false
 const walk=pilot==='four'?walkForecast():undefined
 let latest:Pose|null=null,told:Pose|undefined,last='',lastAction='',sent=0,pong=0
 const fieldHints=farmLanes(role,farm)
 function current(i:number){
  const slot=peers.get(i)
  if(slot&&Date.now()-slot.received<=timeout)return slot
  peers.delete(i);fieldHints.forget(i)
 }
 function canChat(){
  return revision()!==null&&ready&&socket.readyState===1&&roles.some(current)
 }
 function transmit(message:Chat,to?:string){
  send('broadcast',{type:'broadcast',event:'chat',payload:{...message,session,to}})
 }
 function send(event:string,payload:object,ref=String(++seq)){
  if(socket?.readyState===1)socket.send(JSON.stringify({topic:event==='heartbeat'?'phoenix':topic,event,payload,ref,join_ref:'1'}))
 }
 function open(){
  if(closed)return
  ready=false
  session=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-')
  const ws=socket=new WebSocket(url)
  pong=Date.now()
  ws.onopen=()=>{pong=Date.now();send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:locked},...(locked?{access_token:auth}:{})},'1')}
  ws.onmessage=e=>{
   if(closed||ws!==socket||typeof e.data!=='string'||e.data.length>longestLetter)return
   try{
    const m=JSON.parse(e.data)
    if(m.event==='phx_reply'&&m.payload.status==='ok'){
     pong=Date.now()
     if(m.ref==='1'){ready=true;attempt=0;last='';fieldHints.announce();mail.greet();decks.greet();house?.greet()}
    }
    if(m.event==='phx_error'||m.event==='phx_close'||m.payload?.status==='error'){ws.close();return}
    if(m.topic!==topic||m.event!=='broadcast'||revision()===null)return
    const packet=m.payload?.payload
    if(!packet||!isRole(packet.role)||packet.role===role||privateRoom&&packet.role!==(role^1))return
    const id=packet.session
    if(id!==undefined&&(typeof id!=='string'||!/^[-\w]{1,64}$/.test(id)))return
    if(id&&(id===session||roles.some(i=>i!==packet.role&&current(i)?.session===id)))return
    const previous=current(packet.role)
    if(m.payload.event==='look'){mail.hear(packet.role,id,packet.hair,packet.siru);return}if(m.payload.event==='deck'){decks.hear(packet.role,id,packet.deck);return}
    if(m.payload.event==='house'){house?.hear(packet.role,id,packet.scenery);return}
    if(m.payload.event==='pose'){
     const next=readPose(packet,role,privateRoom)
     if(!next)return
     const now=Date.now(),version=packet.revision??0,n=packet.serial??0
     if(!Number.isSafeInteger(version)||version<0||!Number.isSafeInteger(n)||n<0)return
     if(previous&&version<previous.revision)return
     if(previous&&previous.session===(id??'')){
      if(previous.serial&&n<=previous.serial)return
     }else{
      // Once a slot moves to a new phone, ignore delayed snapshots from its old session.
      for(const [token,until] of retired)if(now>until)retired.delete(token)
      if(retired.has(id)&&previous&&version<=previous.revision)return
      if(previous?.session)retired.set(previous.session,now+timeout)
      if(retired.size>historyLimit)retired.delete(retired.keys().next().value!)
      last='';fieldHints.announce();fieldHints.forget(packet.role);mail.greet();decks.greet();house?.greet()
     }
     const seen=decks.dress(mail.dress(privateRoom?next:publicPose(next),id),id)
     peers.set(next.role,{pose:house?.dress(seen,id)??seen,session:id??'',revision:version,serial:n,received:now})
     return
    }
    if(privateRoom||packet.to!==undefined&&packet.to!==session||id&&previous&&id!==previous.session)return
    if(fieldHints.receive(m.payload.event,packet,previous?.session))return
    if(m.payload.event==='visit'){if(id&&previous&&packet.to===session)for(const hear of callers)hear(packet.role,packet.mail)}
    else if(m.payload.event==='chat'){
     const msg=readChat(packet,role)
     if(!msg||!receive)return
     const key=msg.role+':'+msg.id
     if(!accepted.has(key)){
      receive(msg)
      accepted.add(key)
      if(accepted.size>historyLimit*3)accepted.delete(accepted.values().next().value!)
     }
     send('broadcast',{type:'broadcast',event:'chat-received',payload:{role,id:msg.id,to:id,session}})
    }else if(m.payload.event==='chat-received'&&typeof packet.id==='string')acknowledgeChat(retries,packet,id??previous?.session??'',receipt)
   }catch{return}
  }
  ws.onclose=()=>{
   if(ws!==socket)return
   ready=false;peers.clear();fieldHints.clear();retired.clear();retries.clear()
   if(!closed)setTimeout(open,Math.min(30000,1000*2**attempt++))
  }
 }
 open()
 const release=world?worldLease(world,channel,token=>{auth=token;if(ready)send('access_token',{access_token:auth})},
  ()=>{closed=true;ready=false;socket.close();peers.clear();retries.clear()}):undefined
 const heartbeat=setInterval(()=>{
  if(Date.now()-pong>45000)socket.close()
  else if(ready)send('heartbeat',{})
 },20000)
 function broadcastPose(now:number,starting=false){
  const version=revision()
  if(!ready||!latest||version===null||(typeof document!=='undefined'&&document.hidden))return
  const next=budget?budgetedPose(latest,version,last,lastAction,now-sent,starting,secondary,pilot,()=>roles.flatMap(i=>current(i)?.pose??[]),walk,now,told)
   :legacyPose(latest,version,last,now-sent,starting,!!world,()=>roles.some(current))
  if(!next)return
  last=next.value;lastAction=next.action;sent=now;told=latest;const letter=mail.letter(latest),stand=decks.letter(latest)
  if(letter)send('broadcast',{type:'broadcast',event:'look',payload:{role,session,...letter}});if(stand)send('broadcast',{type:'broadcast',event:'deck',payload:{role,session,...stand}})
  const scenery=house?.letter(roles.some(current))
  if(scenery)send('broadcast',{type:'broadcast',event:'house',payload:{role,session,scenery}})
  send('broadcast',{type:'broadcast',event:'pose',payload:{...decks.bare(mail.bare(latest)),...walk?.tell(latest,now,onFoot(latest)),session,revision:version,serial:++serial}})
 }
 const timer=setInterval(()=>{
  if(!ready)return
  const now=Date.now()
  retryChats(retries,now,canChat,i=>current(i)?.session,transmit)
  broadcastPose(now)
  if((farm||world)&&latest&&serial&&revision()!==null&&(typeof document==='undefined'||!document.hidden))fieldHints.send(session,(event,payload)=>send('broadcast',{type:'broadcast',event,payload}))
 },60)
 return {
  listen:(onMessage:(msg:Chat)=>void,onReceipt:typeof receipt)=>{receive=onMessage;receipt=onReceipt},
  visits:(hear:(typeof callers)[number])=>{callers.push(hear)},
  // One phone to one phone; pages that do not know the event ignore it.
  visit:(to:number,mail:object)=>{
   const slot=current(to);if(!ready||!slot?.session||revision()===null)return false
   send('broadcast',{type:'broadcast',event:'visit',payload:{role,session,to:slot.session,mail}})
   return true
  },
  chat:(message:Chat)=>{
   if(!canChat()||message.role!==role)return false
   const clean=readChat(message,role?0:1)
   if(!clean)return false
   const waiting=new Map<number,string>()
   for(const i of roles){
    const slot=current(i)
    if(slot)waiting.set(i,slot.session)
   }
   if(retries.size>=historyLimit)retries.delete(retries.keys().next().value!)
   retries.set(clean.id,{message:clean,start:Date.now(),attempts:0,waiting})
   transmit(clean)
   return true
  },
  update:(p:Pose,whole:Pose=p)=>{
   // A slow software frame can span a whole action between two timer ticks.
   const start=poseStartsAction(p,latest,privateRoom)
   latest=p;if(world)fieldHints.hold(whole.garden);walk?.see(p,Date.now());house?.hold(whole)
   if(start)broadcastPose(Date.now(),true)
  },
  farmHints:()=>fieldHints.list(current),bedsHint:()=>fieldHints.beds(current),
  get:(i:number)=>current(i)?.pose??null,
  ready:()=>ready,
  stop:()=>{closed=true;ready=false;peers.clear();fieldHints.clear();retries.clear();clearInterval(timer);clearInterval(heartbeat);socket.close();release?.()}
 }
}
