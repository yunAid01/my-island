import type {Profile} from './profile.ts'
import {validDate,validPost,type Post} from '../world/post.js'

const empty=():Post=>({letters:[],events:[]})
const cacheKey=(role:number)=>'kkuik.post.v1.'+role
const unavailable='우체국에 연결하지 못했어. 잠시 후 다시 열어 줘.'
const locked='저장 상태를 먼저 확인해 줘.'

// Each author owns only their own outbox. Local play never opens a cached
// online profile. All partner traffic goes through the role-bound server route.
export function postStore(profile:Profile|null,active:()=>number,token:string){
 const online=!!profile&&!!token
 const role=()=>online?profile!.state.role:active()
 function local(owner:number):Post{
  try{
   const p=JSON.parse(localStorage.getItem(cacheKey(owner))??'null')
   if(validPost(p,owner))return p
  }catch{ /* no local record */ }
  return empty()
 }
 const own=(owner:number)=>online?profile!.state.post??empty():local(owner)
 async function partner(owner:number):Promise<Post>{
  if(!online)return local(1-owner)
  try{
   const reply=await fetch('/api/profile',{method:'POST',cache:'no-store',redirect:'error',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    signal:AbortSignal.timeout(8500),body:JSON.stringify({op:'post'})})
   if(reply.ok){
    const {post}=await reply.json()
    if(post===null)return empty()
    if(validPost(post,1-owner))return post
   }
  }catch{ /* No server errors or credentials reach the UI. */ }
  throw Error(unavailable)
 }
 async function read(){
  const owner=role(),other=await partner(owner),mine=own(owner)
  const posts=owner?[other,mine]:[mine,other]
  const letters=posts.flatMap((p,role)=>p.letters.map(v=>({...v,role}))).sort((a,b)=>b.time-a.time)
  const events=posts.flatMap((p,role)=>p.events.map(v=>({...v,role}))).sort((a,b)=>a.date.localeCompare(b.date))
  return {letters,events}
 }
 async function write(owner:number,p:Post){
  if(!validPost(p,owner))return '입력한 내용과 길이를 확인해 줘.'
  if(!online){
   try{localStorage.setItem(cacheKey(owner),JSON.stringify(p));return ''}
   catch{return '기기에 저장하지 못했어. 저장 공간을 확인해 줘.'}
  }
  if(!profile||profile.locked()||!profile.ready())return locked
  profile.state.post=p
  profile.change()
  await profile.flush()
  if(profile.locked())return locked
  return profile.pending()?'서버 저장 대기 중이야. 연결되면 다시 시도할게.':''
 }
 async function send(text:string){
  const owner=role(),p=structuredClone(own(owner))
  if(p.letters.length>=20)return '보낸 편지가 20통이야. 지난 편지를 하나 지워 줘.'
  p.letters.push({id:owner+'-'+crypto.randomUUID(),time:Date.now(),text:text.trim()})
  return write(owner,p)
 }
 async function schedule(date:string,text:string){
  if(!validDate(date))return '날짜를 확인해 줘.'
  const owner=role(),p=structuredClone(own(owner))
  if(p.events.length>=24)return '내 일정이 24개야. 지난 일정을 하나 지워 줘.'
  p.events.push({id:owner+'-'+crypto.randomUUID(),date,text:text.trim()})
  return write(owner,p)
 }
 async function remove(id:string){
  const owner=role(),p=structuredClone(own(owner))
  if(![...p.letters,...p.events].some(e=>e.id===id))return '내가 쓴 편지와 일정만 지울 수 있어.'
  p.letters=p.letters.filter(e=>e.id!==id)
  p.events=p.events.filter(e=>e.id!==id)
  return write(owner,p)
 }
 return {online,read,send,schedule,remove}
}
