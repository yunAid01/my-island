import {islandNow} from '../../island-time.ts'
import {islandStorage} from '../online/island-storage.ts'
import type {Profile} from '../online/profile.ts'
import {validPost,type Post} from '../../world/mail/post.js'

const empty=():Post=>({letters:[]})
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
   const p=JSON.parse(islandStorage.getItem(cacheKey(owner))??'null')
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
  return {letters}
 }
 async function write(owner:number,p:Post){
  if(!validPost(p,owner))return '입력한 내용과 길이를 확인해 줘.'
  if(!online){
   try{islandStorage.setItem(cacheKey(owner),JSON.stringify(p));return ''}
   catch{return '기기에 저장하지 못했어. 저장 공간을 확인해 줘.'}
  }
  if(!profile||profile.locked()||!profile.ready())return locked
  profile.state.post=p
  profile.change()
  await profile.flush()
  if(profile.locked())return locked
  return profile.pending()?'서버 저장 대기 중이야. 연결되면 다시 시도할게.':''
 }
 // A delayed flush can already have put this letter in the author's profile.
 let queuedId:string|undefined
 async function send(text:string){
  const owner=role(),p=structuredClone(own(owner))
  const retry=p.letters.find(l=>l.id===queuedId&&l.text===text.trim())
  if(!retry&&p.letters.length>=20)return '보낸 편지가 20통이야. 내 우체통에서 지난 편지를 하나 지워 줘.'
  const letter=retry??{id:owner+'-'+crypto.randomUUID(),time:islandNow(),text:text.trim()}
  if(!retry)p.letters.push(letter)
  if(online)queuedId=letter.id
  const err=await write(owner,p)
  if(!err)queuedId=undefined
  return err
 }
 async function remove(id:string){
  const owner=role(),p=structuredClone(own(owner))
  if(!p.letters.some(e=>e.id===id))return '내가 쓴 편지만 지울 수 있어.'
  p.letters=p.letters.filter(e=>e.id!==id)
  return write(owner,p)
 }
 return {online,read,send,remove}
}
