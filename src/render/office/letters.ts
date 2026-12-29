import type {Letter,OfficeContext} from './context.ts'
import {spare,type Cell,type Page} from './grid.ts'

const heads=['접수일','구분','담당자','내용','처리'],first=3
const day=new Intl.DateTimeFormat('ko-KR',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
type Line={letter?:Letter,who:number}

/** The mailbox page: letters as enquiries, and a blank line for each friend. */
export function letterPage(ctx:OfficeContext,say:(text:string)=>void,write:(label:string,send:(text:string)=>Promise<boolean>)=>void){
 let lines:Line[]=[],loading=false,read=0
 const name=(role:number)=>ctx.names[role]??'친구'
 async function load(){
  if(!ctx.mail||loading)return
  loading=true
  try{
   const {letters}=await ctx.mail.read(),me=ctx.me()
   lines=letters.filter(l=>l.role!==l.to&&(l.to===me||l.role===me)&&ctx.names[l.role]&&ctx.names[l.to]).sort((a,b)=>b.time-a.time)
    .map(letter=>({letter,who:letter.role===me?letter.to:letter.role}))
   read=Date.now()
  }catch(e){say(e instanceof Error?e.message:'불러오지 못했어요.');read=Date.now()}
  finally{loading=false}
 }
 function reply(who:number){
  write(name(who)+'에게 · 쓰고 Enter',async text=>{
   const error=await ctx.mail!.send(text,who)
   say(error||name(who)+'에게 보냈어요.')
   if(!error)void load()
   return !error
  })
 }
 const rows=()=>[...lines,...ctx.names.flatMap((_,who)=>who===ctx.me()?[]:[{who} as Line])]
 function cell(r:number,c:number):Cell|undefined{
  if(!r)return c?undefined:{text:'문의 접수 대장',cls:'title'}
  if(!ctx.mail)return r===first&&!c?{text:'접수 내역이 없습니다.',cls:'small'}:undefined
  if(r===first-1)return heads[c]?{text:heads[c],cls:'head'}:undefined
  const line=rows()[r-first],l=line?.letter
  if(!line)return
  const mine=l?.role===ctx.me()
  if(c===0)return {text:l?day.format(l.time):'',cls:'mid'}
  if(c===1)return {text:l?mine?'발신':'접수':'신규',cls:'mid'}
  if(c===2)return {text:name(line.who),cls:'mid'}
  if(c===3)return {text:l?.text??''}
  if(c===4)return mine?{text:'발송 완료',cls:'mid wait'}:{text:l?'회신':'작성',cls:'mid todo',formula:'=편지쓰기('+name(line.who)+')',run:()=>reply(line.who)}
 }
 const page:Page={title:'문의 접수',widths:[118,64,92,430,92,...spare],rows:40,cell}
 return {page,refresh(){if(Date.now()-read>60000)void load();page.rows=Math.max(40,rows().length+first+8)}}
}
