import type {RoomSnapshot,RoomSyncClient} from '../../render/room/room-sync-client.ts'
import {visitRetry,visitWait} from '../../world/homes/house-visit.ts'
type Wire={kind:'sync-ask'|'sync-grant'|'sync-no',id:string,proof?:string}
type Host={role:()=>number,name:(role:number)=>string,notice:(text:string)=>void,send:(to:number,message:Wire)=>boolean,
 question:(name:string,answer:(yes:boolean)=>void)=>()=>void,
 welcome:(snapshot:RoomSnapshot)=>boolean,refresh:(snapshot:RoomSnapshot)=>boolean,inside:(owner:number)=>boolean,visible?:()=>boolean,prepare:()=>Promise<boolean>}
const proof=(v:unknown):v is string=>typeof v==='string'&&v.length<=960&&/^[-\w]+\.[-\w]{43}$/.test(v)
export function readRoomSyncWire(raw:unknown):Wire|undefined{
 if(!raw||typeof raw!=='object')return
 const {kind,id,proof:token}=raw as Record<string,unknown>
 if(typeof id!=='string'||!/^[-\w]{1,64}$/.test(id))return
 if(kind==='sync-no')return {kind,id}
 if((kind==='sync-ask'||kind==='sync-grant')&&proof(token))return {kind,id,proof:token}
}
export function roomSyncCalls(api:RoomSyncClient,ctx:Host,now=()=>Date.now()){
 type Call={owner:number,id:string,start:number,sent:number,challenge?:string,reading?:boolean}
 type Consent={id:string,challenge:string,until:number,close:()=>void,reply?:Wire}
 let call:Call|undefined,visit:{owner:number,grant:string,revision:number,until:number,next:number,reading:boolean,pending?:RoomSnapshot}|undefined
 const consents=new Map<number,Consent>()
 function ask(owner:number){
  if(owner===ctx.role())return false
  if(call?.owner===owner)return true
  const current:Call={owner,id:Math.random().toString(36).slice(2)+now().toString(36),start:now(),sent:now()}
  call=current
  ctx.notice('문을 두드리고 있어요…')
  void api.challenge(owner).then(challenge=>{
   if(call!==current)return
   current.challenge=challenge;ctx.send(owner,{kind:'sync-ask',id:current.id,proof:challenge})
  }).catch(()=>{if(call===current){call=undefined;ctx.notice('방문 준비가 어려워요. 다시 두드려 주세요.')}})
  return true
 }
 function hear(from:number,raw:unknown){
  const m=readRoomSyncWire(raw);if(!m||from===ctx.role()||from<0||from>3)return
  if(m.kind==='sync-ask'){
   const old=consents.get(from)
   if(old?.id===m.id){if(old.challenge===m.proof&&old.reply)ctx.send(from,old.reply);return}
   old?.close()
   const entry:Consent={id:m.id,challenge:m.proof!,until:now()+visitWait,close:()=>{}}
   consents.set(from,entry)
   entry.close=ctx.question(ctx.name(from),yes=>{
    if(consents.get(from)!==entry||now()>entry.until)return
    entry.close()
    void (async()=>{
     let reply:Wire={kind:'sync-no',id:m.id}
     try{if(yes&&await ctx.prepare())reply={kind:'sync-grant',id:m.id,proof:await api.approve(from,entry.challenge)}}catch{}
     if(consents.get(from)!==entry||now()>entry.until)return
     entry.reply=reply;ctx.send(from,reply)
    })()
   })
   return
  }
  const current=call
  if(!current||current.owner!==from||current.id!==m.id||!current.challenge||current.reading)return
  if(m.kind==='sync-no'){call=undefined;ctx.notice('지금은 친구 집에 방문하기 어려워요.');return}
  current.reading=true
  void api.read(from,m.proof!,0).then(snapshot=>{
   if(call!==current)return
   call=undefined
   if(snapshot&&ctx.welcome(snapshot))visit={owner:from,grant:m.proof!,revision:snapshot.revision,until:now()+285000,next:now()+5000,reading:false}
   else ctx.notice('친구 집의 저장된 장면을 확인하지 못했어요.')
  }).catch(()=>{if(call===current){call=undefined;ctx.notice('방문 연결이 끊겼어요. 다시 두드려 주세요.')}})
 }
 function tick(){
  const t=now()
  for(const [role,c] of consents)if(t>c.until){c.close();consents.delete(role)}
  if(call){
   if(t-call.start>visitWait){call=undefined;ctx.notice('친구의 대답이 없어요. 다시 두드려 주세요.')}
   else if(call.challenge&&!call.reading&&t-call.sent>visitRetry){call.sent=t;ctx.send(call.owner,{kind:'sync-ask',id:call.id,proof:call.challenge})}
  }
  const current=visit
  if(!current)return
  if(!ctx.inside(current.owner)||t>current.until){visit=undefined;return}
  if(ctx.visible?.()===false)return
  if(current.pending&&ctx.refresh(current.pending)){current.revision=current.pending.revision;current.pending=undefined}
  if(current.reading||current.pending||t<current.next)return
  current.reading=true;current.next=t+5000
  void api.read(current.owner,current.grant,current.revision).then(snapshot=>{
   if(visit===current&&ctx.inside(current.owner)&&snapshot)current.pending=snapshot
  }).catch(()=>{current.next=now()+10000}).finally(()=>{current.reading=false})
 }
 return {ask,hear,tick,waiting:()=>call?.owner}
}
