import {addressed,isleInbox,islePost,packIsle,readIsle,tagOf} from '../../world/build/mail.ts'

export type Wire={visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void,others:()=>readonly {role:number}[]}
type Shelf=Pick<Storage,'getItem'|'setItem'>
// A big island goes out a few parts at a time, so the live channel keeps room for everybody's steps.
const settleMs=700,askMs=40000,partsAtOnce=2
// Every phone holds a copy of each friend's island, so a castle is still there
// while its owner is away. Only owners send, and only when it changed.
export function shareIsles(wire:Wire|null,shelf:Shelf,mine:()=>string,seen:(role:number,text:string)=>void,now=Date.now,post=islePost){
 const held=new Map<number,string>(),inbox=new Map<number,ReturnType<typeof isleInbox>>(),asked=new Map<number,number>(),told=new Map<number,string>()
 let changed=0,next=0
 const key=(role:number)=>post.shelf+role
 function keep(role:number,text:string,store=true){
  if(held.get(role)===text)return
  held.set(role,text);seen(role,text)
  if(store)try{shelf.setItem(key(role),text)}catch{/* A picture for next time only. */}
 }
 // Who still waits for news, and the rest of what is on its way to one of them.
 const waiting=new Set<number>()
 let going:{to:number,tag:string,parts:ReturnType<typeof packIsle>}|undefined,room=partsAtOnce
 function deliver(){
  while(room>0){
   if(!going){
    const [to]=waiting
    if(to===undefined)return
    const text=mine();waiting.delete(to);going={to,tag:tagOf(text),parts:packIsle(text)}
   }
   const {to,tag,parts}=going
   room--
   if(!wire!.visit(to,addressed(parts.shift()!,post)))going=undefined
   else if(!parts.length){told.set(to,tag);going=undefined}
  }
 }
 function send(to:number){waiting.add(to);deliver()}
 wire?.visits((from,raw)=>{
  const m=readIsle(raw,post)
  if(!m)return
  if(m.kind==='isle-ask'){if(m.have!==tagOf(mine()))send(from);else told.set(from,m.have);return}
  let box=inbox.get(from);if(!box){box=isleInbox(post.valid);inbox.set(from,box)}
  const whole=box(m)
  if(whole!==undefined)keep(from,whole)
 })
 return {
  copy:(role:number)=>held.get(role),roles:()=>[...held.keys()],
  remember(roles:readonly number[]){for(const role of roles)try{const text=shelf.getItem(key(role));if(text&&post.valid(text))keep(role,text,false)}catch{/* Storage is off. */}},
  changed(){changed=now()+settleMs},
  tick(){
   const t=now()
   if(!wire||t<next)return
   next=t+300;room=partsAtOnce;deliver()
   const here=wire.others().map(p=>p.role)
   for(const role of asked.keys())if(!here.includes(role)){asked.delete(role);told.delete(role);waiting.delete(role);if(going?.to===role)going=undefined}
   for(const role of here){
    if(t<(asked.get(role)??0))continue
    if(wire.visit(role,{kind:post.ask,have:held.has(role)?tagOf(held.get(role)!):''}))asked.set(role,t+askMs+role*900)
   }
   if(changed&&t>=changed){changed=0;const tag=tagOf(mine());for(const role of here)if(told.get(role)!==tag)send(role)}
  }
 }
}
