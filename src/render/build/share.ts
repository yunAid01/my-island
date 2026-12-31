import {addressed,isleInbox,islePost,packIsle,readIsle,tagOf} from '../../world/build/mail.ts'

export type Wire={visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void,others:()=>readonly {role:number}[]}
type Shelf=Pick<Storage,'getItem'|'setItem'>
const settleMs=700,askMs=40000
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
 function send(to:number){
  const text=mine(),tag=tagOf(text)
  if(packIsle(text).every(m=>wire!.visit(to,addressed(m,post))))told.set(to,tag)
 }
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
   next=t+300
   const here=wire.others().map(p=>p.role)
   for(const role of asked.keys())if(!here.includes(role)){asked.delete(role);told.delete(role)}
   for(const role of here){
    if(t<(asked.get(role)??0))continue
    if(wire.visit(role,{kind:post.ask,have:held.has(role)?tagOf(held.get(role)!):''}))asked.set(role,t+askMs+role*900)
   }
   if(changed&&t>=changed){changed=0;const tag=tagOf(mine());for(const role of here)if(told.get(role)!==tag)send(role)}
  }
 }
}
