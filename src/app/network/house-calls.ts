import {otherPair,packRoom,readVisit,unpackRoom,visitRetry,visitWait,type VisitDesign,type VisitMail} from '../../world/homes/house-visit.ts'

type Host={
 role:()=>number,name:(role:number)=>string,notice:(text:string)=>void,
 send:(to:number,mail:VisitMail)=>boolean,
 // The rooms of this player's own house, as they look right now.
 mine:()=>readonly Parameters<typeof packRoom>[3][],
 // Shows "허용할까요?"; the returned function takes the question away again.
 question:(name:string,answer:(yes:boolean)=>void)=>()=>void,
 welcome:(owner:number,rooms:VisitDesign[])=>void
}
type Call={owner:number,id:string,start:number,sent:number,level?:number,rooms:VisitDesign[]}
type Caller={id:string,answer?:boolean,close:()=>void,until:number}

// Asks at a door and answers at one's own. A lost message is simply asked again
// under the same id, so the owner sees each question once.
export function houseCalls(ctx:Host,now=()=>Date.now()){
 let call:Call|undefined
 const callers=new Map<number,Caller>()
 function reply(to:number,id:string,yes:boolean){
  if(!yes){ctx.send(to,{kind:'no',id});return}
  const rooms=ctx.mine(),level=rooms.length-1
  ctx.send(to,{kind:'yes',id,level})
  rooms.forEach((d,i)=>ctx.send(to,packRoom(id,level,i,d)))
 }
 function asked(from:number,id:string){
  const old=callers.get(from)
  if(old?.id===id){if(old.answer!==undefined)reply(from,id,old.answer);return}
  old?.close()
  const caller:Caller={id,until:now()+visitWait,close:()=>{}}
  callers.set(from,caller)
  caller.close=ctx.question(ctx.name(from),yes=>{
   if(callers.get(from)!==caller||caller.answer!==undefined)return
   caller.answer=yes;caller.close();reply(from,id,yes)
  })
 }
 function hear(from:number,raw:unknown){
  const m=readVisit(raw)
  if(!m||!otherPair(from,ctx.role()))return
  if(m.kind==='ask'){asked(from,m.id);return}
  if(!call||call.owner!==from||call.id!==m.id)return
  if(m.kind==='no'){call=undefined;ctx.notice(ctx.name(from)+': 지금은 조금 곤란해요. 다음에 놀러 와요!');return}
  call.level=m.level
  if(m.kind==='room')call.rooms[m.room]=unpackRoom(m)
  for(let i=0;i<=m.level;i++)if(!call.rooms[i])return
  const {owner,rooms}=call;call=undefined
  ctx.welcome(owner,rooms.slice(0,m.level+1))
 }
 function ask(owner:number){
  if(call?.owner===owner)return true
  const id=Math.random().toString(36).slice(2)+now().toString(36)
  if(!otherPair(owner,ctx.role())||!ctx.send(owner,{kind:'ask',id}))return false
  call={owner,id,start:now(),sent:now(),rooms:[]}
  ctx.notice('똑똑! '+ctx.name(owner)+'에게 들어가도 되는지 물어보고 있어요.')
  return true
 }
 function tick(){
  const t=now()
  for(const c of callers.values())if(c.answer===undefined&&t>c.until)c.close()
  if(!call)return
  if(t-call.start>visitWait){const {owner}=call;call=undefined;ctx.notice(ctx.name(owner)+'의 대답이 없어요. 조금 있다 다시 두드려 봐요.')}
  else if(t-call.sent>visitRetry){call.sent=t;ctx.send(call.owner,{kind:'ask',id:call.id})}
 }
 return {ask,hear,tick,waiting:()=>call?.owner}
}
